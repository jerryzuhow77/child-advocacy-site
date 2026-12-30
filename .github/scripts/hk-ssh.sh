#!/usr/bin/env bash
# Use only on a fresh, trusted GitHub-hosted Linux runner.
set -Eeuo pipefail
umask 077
export LC_ALL=C
fail() { printf '::error::HK SSH %s\n' "$1" >&2; exit 1; }
dir="${RUNNER_TEMP:?}/hk-ssh"
cfg="$dir/config"
stop_tunnel() {
  local pid
  [[ -f $dir/pid ]] || return 0
  read -r pid < "$dir/pid"
  [[ $pid =~ ^[1-9][0-9]*$ ]] || fail 'invalid tunnel pid'
  if kill -0 "$pid" 2>/dev/null; then
    # Never signal a reused PID.
    if [[ $(readlink "/proc/$pid/exe" || :) == "$(command -v ssh)" ]] &&
       grep -Fzxq -- "$cfg" "/proc/$pid/cmdline"; then
      kill "$pid" 2>/dev/null || ! kill -0 "$pid" 2>/dev/null || fail 'tunnel cleanup failed'
    fi
  fi
  rm -f "$dir/pid"
}
case "${1:-}" in
  cleanup)
    stop_tunnel
    rm -f -- "$dir"/{key,known_hosts,config,stderr,stats}
    exit 0 ;;
  deploy|sync) mode=$1 ;;
  *) fail 'invalid mode' ;;
esac

# Validate the complete profile before touching disk or connecting. Report only
# configuration names. Never substitute the retired VM address or learn a pin online.
host=${HK_HOST:-}
user=${HK_USER:-}
port=${HK_PORT:-}
key=${HK_KEY_A:-${HK_KEY_B:-${HK_KEY_C:-}}}
missing=()
[[ -n $host ]] || missing+=(TENCENT_SSH_HOST)
[[ -n $user ]] || missing+=(TENCENT_SSH_USER)
[[ -n $port ]] || missing+=(TENCENT_SSH_PORT)
[[ -n $key ]] || missing+=('TENCENT_SSH_PRIVATE_KEY (or configured client identity)')
[[ -n ${HK_KNOWN_HOSTS:-} ]] || missing+=(TENCENT_SSH_KNOWN_HOSTS)
if (( ${#missing[@]} )); then
  printf -v fields '%s, ' "${missing[@]}"
  fail "required configuration not supplied to $mode: ${fields%, }. Check repository Actions secrets and their scope. No connection attempted."
fi
# Normalize CRLF and edge whitespace in copied single-line settings. Keep
# interior whitespace invalid and require exact host-key/port agreement.
trim_setting() {
  local value=$1
  value="${value#"${value%%[![:space:]]*}"}"
  printf '%s' "${value%"${value##*[![:space:]]}"}"
}
host=$(trim_setting "$host")
host=${host,,}
user=$(trim_setting "$user")
port=$(trim_setting "$port")
[[ $host =~ ^[a-z0-9][a-z0-9.-]*$ && $host != *..* && $host != *. ]] || fail 'invalid TENCENT_SSH_HOST: use only the confirmed IPv4 address or DNS name without scheme, user, path or port'
[[ $user =~ ^[a-z_][a-z0-9_-]*$ ]] || fail 'invalid TENCENT_SSH_USER'
[[ $port =~ ^[1-9][0-9]{0,4}$ ]] && (( port <= 65535 )) || fail 'invalid TENCENT_SSH_PORT: expected 1-65535'
mkdir -m 700 "$dir" || fail 'cannot create isolated directory'
printf '%s\n' "$key" > "$dir/key"
unset key HK_KEY_A HK_KEY_B HK_KEY_C
ssh-keygen -y -P '' -f "$dir/key" >/dev/null 2>&1 || fail 'client identity unusable in batch mode'

# Require a single out-of-band verified known_hosts record, including the port.
endpoint=$host
if [[ $port != 22 ]]; then endpoint="[$host]:$port"; fi
pin=${HK_KNOWN_HOSTS:-}
pin=${pin%$'\n'}
pin=${pin%$'\r'}
[[ $pin != *$'\n'* && $pin != *$'\r'* ]] || fail 'expected one host key record'
read -r name type pub rest <<< "$pin"
[[ ${name,,} == "$endpoint" && $type =~ ^(ssh-ed25519|ecdsa-sha2-nistp(256|384|521)|ssh-rsa)$ &&
   $pub =~ ^[A-Za-z0-9+/]+=*$ && -z $rest ]] || fail 'missing pin or host/port/key format mismatch'
printf '%s\n' "$pin" > "$dir/known_hosts"
ssh-keygen -l -f "$dir/known_hosts" >/dev/null 2>&1 || fail 'invalid host public key'
cat > "$cfg" <<EOF
Host hk-origin
    HostName $host
    User $user
    Port $port
    IdentityFile "$dir/key"
    IdentitiesOnly yes
    BatchMode yes
    PreferredAuthentications publickey
    StrictHostKeyChecking yes
    UserKnownHostsFile "$dir/known_hosts"
    GlobalKnownHostsFile none
    UpdateHostKeys no
    ConnectTimeout 15
    ConnectionAttempts 1
    ServerAliveInterval 15
    ServerAliveCountMax 3
    ForwardAgent no
    ExitOnForwardFailure yes
EOF

# Only a no-op or the read-only tunnel may be retried. Never replay a transfer,
# remote deployment action or reconciliation request.
if [[ $mode == sync ]]; then
  command -v lsof >/dev/null || fail 'lsof required to check tunnel ownership'
fi
preflight() {
  if [[ $mode == deploy ]]; then
    timeout -k 3s 35s ssh -F "$cfg" hk-origin true
    return $?
  fi
  local pid deadline=$((SECONDS+35))
  ssh -F "$cfg" -NT -L 127.0.0.1:18787:127.0.0.1:8787 hk-origin </dev/null >/dev/null &
  pid=$!
  printf '%s\n' "$pid" > "$dir/pid" || { kill "$pid"; return 1; }
  while (( SECONDS < deadline )); do
    if ! kill -0 "$pid" 2>/dev/null; then
      wait "$pid" || return $?
      return 1
    fi
    # A different process listening on 18787 must never satisfy readiness.
    if lsof -nP -a -p "$pid" -iTCP@127.0.0.1:18787 -sTCP:LISTEN -t >/dev/null; then
      return 0
    fi
    sleep 0.25
  done
  stop_tunnel
  return 124
}
for attempt in 1 2; do
  if preflight 2>"$dir/stderr"; then
    echo "HK SSH $mode preflight passed"
    exit 0
  else
    rc=$?
  fi
  # Do not print raw diagnostics or runner credentials.
  case "$(<"$dir/stderr")" in
    *"HOST IDENTIFICATION HAS CHANGED"*|*"Host key verification failed"*|*"host key is known"*|*"no matching host key"*) fail 'host key verification or algorithm failure' ;;
    *"Permission denied"*|*"Load key"*|*"sign_and_send_pubkey"*) fail 'client authentication failed' ;;
    *"Could not resolve hostname"*) fail 'DNS resolution failed' ;;
    *"Connection refused"*) fail 'connection refused' ;;
    *"No route to host"*|*"Network is unreachable"*) fail 'network unreachable' ;;
    *"Address already in use"*|*"Could not request local forwarding"*) fail 'local forwarding failed' ;;
    *"timed out"*|*"Timeout"*|*"Connection reset"*) reason='transport timeout/reset' ;;
    *) if [[ $rc == 124 ]]; then reason='preflight exceeded 35s'; else fail "preflight failed (exit $rc)"; fi ;;
  esac
  [[ $attempt == 1 ]] || fail "$reason"
  stop_tunnel
  echo "::warning::HK SSH $reason, retrying once"
  sleep 3
done
