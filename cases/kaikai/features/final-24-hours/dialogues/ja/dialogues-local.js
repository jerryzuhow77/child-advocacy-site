const q = (selector, root = document) => root?.querySelector(selector) ?? null;
const qa = (selector, root = document) => root ? [...root.querySelectorAll(selector)] : [];
const filterButtons = qa("[data-filter]");
const events = qa(".event");
const empty = q(".empty");
let activeView = "event";
let activeFilter = "all";
const refreshTimeline = () => {
  if (!events.length) return;
  let visible = 0;
  events.forEach((event) => {
    const show =
      event.dataset.view === activeView &&
      (activeFilter === "all" || event.dataset.status === activeFilter);
    event.hidden = !show;
    if (show) visible++;
  });
  if (empty) empty.hidden = visible > 0;
};
filterButtons.forEach((button) =>
  button.addEventListener("click", () => {
    filterButtons.forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    activeFilter = button.dataset.filter;
    refreshTimeline();
  }),
);
qa("[data-view-button]").forEach((button) =>
  button.addEventListener("click", () => {
    qa("[data-view-button]").forEach((item) => {
      item.classList.remove("active");
      item.setAttribute("aria-selected", "false");
    });
    button.classList.add("active");
    button.setAttribute("aria-selected", "true");
    activeView = button.dataset.viewButton;
    refreshTimeline();
  }),
);
q("#sectionJump")?.addEventListener("change", (event) => {
  if (event.target.value)
    q("#" + CSS.escape(event.target.value))?.scrollIntoView({
      behavior: "smooth",
    });
});
const marks = q(".hour-marks");
if (marks)
  marks.innerHTML = Array.from(
    { length: 24 },
    (_, index) => '<i title="' + String(index).padStart(2, "0") + ':00"></i>',
  ).join("");
const normalize = (value) =>
  value.toLocaleLowerCase("zh-Hant").replace(/\s+/g, "");
const articleSearch = q("#articleSearch");
if (articleSearch) {
  const results = q("#articleSearchResults");
  const status = q("#articleSearchStatus");
  const searchable = qa(
    ".event,.dossier-grid article,.matrix-section tbody tr,.conflict-grid article,.questions li,.sources li",
  );
  searchable.forEach((item, index) => {
    if (!item.id) item.id = "search-item-" + (index + 1);
  });
  const run = () => {
    const term = normalize(articleSearch.value);
    results.innerHTML = "";
    if (!term) {
      status.textContent = "未検索";
      return;
    }
    const matches = searchable.filter((item) =>
      normalize(item.textContent).includes(term),
    );
    status.textContent = "検索結果：" + matches.length + "件";
    matches.slice(0, 20).forEach((item) => {
      const a = document.createElement("a");
      a.href = "#" + item.id;
      a.textContent = (q("h3,h4,th,b", item)?.textContent || item.textContent)
        .trim()
        .slice(0, 52);
      results.append(a);
    });
  };
  articleSearch.addEventListener("input", run);
  q(".reader-tools [data-clear-search]")?.addEventListener("click", () => {
    articleSearch.value = "";
    run();
    articleSearch.focus();
  });
}
const dialogueSearch = q("#dialogueSearch");
if (dialogueSearch) {
  qa(".day-stream").forEach((stream) => {
    let group = null;
    [...stream.children].forEach((item) => {
      if (item.classList.contains("date-divider")) {
        group = document.createElement("details");
        group.className = "dialogue-date-group";
        const summary = document.createElement("summary");
        summary.innerHTML =
          '<span class="date-group-date">' +
          item.textContent.trim() +
          '</span><span class="date-group-count"></span><span class="date-group-hint">会話を開く</span>';
        const content = document.createElement("div");
        content.className = "date-group-content";
        group.append(summary, content);
        stream.insertBefore(group, item);
        item.remove();
      } else if (group) {
        q(".date-group-content", group).append(item);
      }
    });
  });
  const rows = qa(".message-row");
  const notes = qa(".evidence-note");
  const controls = qa("[data-dialogue-filter]");
  const monthPicker = q("#dialogueMonth");
  const status = q("#dialogueSearchStatus");
  let dialogueFilter = "all";
  qa(".dialogue-date-group").forEach((group) => {
    const date = q(".date-group-date", group).textContent.trim();
    const dayRows = qa(".message-row", group);
    dayRows.forEach((row) => (row.dataset.date = date));
    q(".date-group-count", group).textContent = dayRows.length + "件";
  });
  
  const apply = () => {
    const term = normalize(dialogueSearch.value);
    const month = monthPicker.value;
    let visible = 0;
    rows.forEach((row) => {
      const text = row.dataset.date + " " + row.textContent;
      
      const issueMatch =
        dialogueFilter === "all" ||
        (dialogueFilter === "key" && row.classList.contains("key-message")) ||
        (row.dataset.topics||"").split(" ").includes(dialogueFilter);
      const show =
        issueMatch &&
        (!term || normalize(text).includes(term)) &&
        (month === "all" || row.dataset.date.startsWith(month));
      row.hidden = !show;
      if (show) visible++;
    });
    notes.forEach((note) => {
      note.hidden = dialogueFilter !== "all" && dialogueFilter !== "key";
    });
    qa(".dialogue-date-group").forEach((group) => {
      const shown = qa(".message-row", group).filter((row) => !row.hidden);
      group.hidden = shown.length === 0;
      q(".date-group-count", group).textContent =
        shown.length + "／" + qa(".message-row", group).length + "件";
      if ((term || dialogueFilter !== "all" || month !== "all") && shown.length)
        group.open = true;
    });
    status.textContent = "表示中：" + visible + "件のメッセージ";
  };
  dialogueSearch.addEventListener("input", apply);
  monthPicker.addEventListener("change", apply);
  controls.forEach((button) =>
    button.addEventListener("click", () => {
      controls.forEach((item) => item.classList.remove("active"));
      button.classList.add("active");
      dialogueFilter = button.dataset.dialogueFilter;
      apply();
    }),
  );
  q(".dialogue-tools [data-clear-search]")?.addEventListener("click", () => {
    dialogueSearch.value = "";
    dialogueFilter = "all";
    monthPicker.value = "all";
    controls.forEach((item) =>
      item.classList.toggle("active", item.dataset.dialogueFilter === "all"),
    );
    apply();
    dialogueSearch.focus();
  });
  apply();
}
const highlightPhrase = (root, phrase, tone, label) => {
  if (!root || !phrase) return false;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      if (
        !node.nodeValue.includes(phrase) ||
        node.parentElement.closest("mark,.highlight-comment,.copy-evidence")
      )
        return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    },
  });
  const node = walker.nextNode();
  if (!node) return false;
  const start = node.nodeValue.indexOf(phrase);
  const after = node.splitText(start);
  const tail = after.splitText(phrase.length);
  const mark = document.createElement("mark");
  mark.className = "evidence-highlight highlight-" + tone;
  mark.title = label;
  mark.textContent = after.nodeValue;
  after.replaceWith(mark);
  if (!tail.nodeValue) tail.remove();
  return true;
};
const addHighlightComment = (root, note) => {
  if (!root || !note?.text || q(":scope > .highlight-comment", root)) return;
  const comment = document.createElement("div");
  comment.className =
    "highlight-comment " +
    (note.tone === "verify"
      ? "verify-note"
      : note.tone === "boundary"
        ? "boundary-note"
        : "dispute-note");
  const label = document.createElement("strong");
  label.textContent = note.label + "：";
  comment.append(label, document.createTextNode(note.text));
  root.append(comment);
};
const findDialogueRow = (section, row) =>
  qa("#" + section + " .message-row").find(
    (item) => q(".row-number", item)?.textContent.trim() === row,
  );
const dialogueHighlights = [
  {"section": "chen-liu", "row": "100", "marks": [["前の保育者は厳しく、たたいたこともあるのかもしれません", "dispute", "未確認の推測"]], "note": {"label": "疑問点", "text": "保育者の推測で、画像の添付も前の保育者に確認した形跡もない。"}},
  {"section": "chen-liu", "row": "101", "marks": [["昔ながらのやり方だったのかも", "dispute", "推測への同調"]], "note": {"label": "争点", "text": "未確認の推測に同調した結果、その後の異変を説明する前提になったのか。"}},
  {"section": "chen-liu", "row": "324", "marks": [["その後も熱は続いていますか。大丈夫ですか", "verify", "質問後の対応は要確認"]], "note": {"label": "争点", "tone": "verify", "text": "問い直したことは分かる。診断、治療、再診の結果まで確認したか。"}},
  {"section": "chen-liu", "row": "325", "marks": [["来たときからずっと鼻水が止まりません", "signal", "続く症状"], ["アレルギー体質なのかもしれませんね", "dispute", "保育者の推測"]], "note": {"label": "疑問点", "text": "症状が続くとの報告と、医学的確認が必要なアレルギーという推測は別である。"}},
  {"section": "chen-liu", "row": "372", "marks": [["歯ぎしりで歯が抜けてしまいました", "dispute", "原因は医学的確認が必要"], ["歯が見当たりません", "signal", "歯の重大な異変"]], "note": {"label": "重要な争点", "text": "歯の脱落は確認できる重大な兆候であり、保育者の話だけでは歯ぎしりが原因とは断定できない。"}},
  {"section": "chen-liu", "row": "376", "marks": [["歯が抜けるほどではありません", "signal", "保育者も異常と認識"]]},
  {"section": "chen-liu", "row": "382", "marks": [["もともと歯が弱いのかもしれませんね", "dispute", "医学的裏付けのない推測"]], "note": {"label": "疑問点", "text": "歯が弱いという推測を裏付ける診断や診療録は会話にない。"}},
  {"section": "chen-liu", "row": "405", "marks": [["奥の臼歯が生えてからでないと作れない", "verify", "伝聞の歯科指示を確認"]], "note": {"label": "要確認", "tone": "verify", "text": "一つの伝聞に頼らず、歯科診療録、紹介の助言、当日の付き添いの説明と照合する必要がある。"}},
  {"section": "chen-liu", "row": "406", "marks": [["では今は待つんですね", "dispute", "待つことにとどまる"]], "note": {"label": "争点", "text": "義歯を待つことと、短期間に多くの歯が抜けた原因を調べることは別問題だ。"}},
  {"section": "chen-liu", "row": "409", "marks": [["以前の刺激や不公平な扱い", "dispute", "歯科医の証言と異なる伝聞"]], "note": {"label": "直接の矛盾", "text": "歯科医は、歯ぎしりでこれほど歯が抜けるとは考えにくいと説明し、病院での検査を勧めたと証言した。"}},
  {"section": "chen-liu", "row": "493", "marks": [["かんだり歯ぎしりしたりして4本目の歯が抜けました", "signal", "4本目の脱落"]], "note": {"label": "争点", "text": "すでに3本の異常な脱落を知っていた中で、4本目を受けて直ちに受診、けがの確認、通告を行ったか。"}},
  {"section": "chen-liu", "row": "496", "marks": [["先月、4本目もぐらついているとおっしゃっていましたね", "verify", "既知の歯の異変"]]},
  {"section": "chen-grandmother", "row": "023", "marks": [["額のあざ", "signal", "目に見える身体の兆候"], ["走っていてぶつけた", "dispute", "保育者の説明は要確認"], ["食欲が落ちています", "signal", "食欲と外見の変化"], ["眠かったので、あどけない表情に見えます", "dispute", "写真の表情の説明"]], "note": {"label": "争点", "text": "祖母にはあざ、やせ、表情の変化の原因が説明された。裁判所は同じ写真に目で分かる異変を認めた。"}},
  {"section": "chen-grandmother", "row": "040", "marks": [["今までに歯が4本抜けました", "signal", "歯の重大な異変"], ["以前の刺激や不公平な扱い", "dispute", "以前の養育に結び付ける"], ["その影響の可能性が高いです", "dispute", "原因を結論づける説明"]], "note": {"label": "疑問点", "text": "祖母に伝わったのは結論で、歯ぎしりでは説明しにくく紹介受診を勧めたという歯科医の証言内容は含まれていない。"}},
  {"section": "chen-grandmother", "row": "084", "marks": [["今は前の保育者とこのことを話す時期ではないと思います", "verify", "独立した確認の延期"]], "note": {"label": "証拠の限界", "tone": "boundary", "text": "この一文だけでは妨害を証明できない。独立した情報源として前の保育者にいつ確認したのかが争点だ。"}},
  {"section": "chen-liu", "row": "541", "marks": [["大丈夫ですか？", "verify", "死亡後の気遣いの順序"]], "note": {"label": "証拠の限界", "tone": "boundary", "text": "挨拶と連絡の順番は検討できるが、一言だけで無関心、共謀、故意は推認できない。"}},
];
dialogueHighlights.forEach((item) => {
  const row = findDialogueRow(item.section, item.row);
  if (!row) return;
  let marked = false;
  item.marks.forEach(([phrase, tone, label]) => {
    marked = highlightPhrase(q("p", row), phrase, tone, label) || marked;
  });
  if (marked || item.note) {
    row.classList.add("key-message");
    addHighlightComment(row, item.note);
  }
});
const treatmentHighlights = [
  {"id": "record-17", "marks": [["前の保育者は厳しかったのかもしれない", "dispute", "未確認の前の保育者への推測"]], "note": {"label": "疑問点", "text": "推測であり、判決によれば陳は自分で見ておらず、裏付ける写真や動画も見ていない。"}},
  {"id": "record-21", "marks": [["以前は運動が足りなかったのかもしれない", "dispute", "未確認の過去の養育への推測"]], "note": {"label": "疑問点", "text": "再び過去の養育に原因を求めているが、前の保育者や客観的記録に当たった形跡は抜粋にない。"}},
  {"id": "record-24", "marks": [["大きなあざ", "signal", "大きなあざを目撃"], ["以前何かあったのではないか", "dispute", "過去の経験への言及"]], "note": {"label": "中心的な争点", "text": "大きなあざを目撃した後、写真や診療資料を入手し、訪問や通告の対応を強めたか。"}},
  {"id": "record-26", "marks": [["ほかに異常なし", "dispute", "未解明のけがとの食い違い"]], "note": {"label": "矛盾・食い違い", "text": "9月のあざの経過確認が残る中で、10月の記録は「ほかに異常なし」と結ばれた。"}},
  {"id": "record-28", "marks": [["まず入浴させ水分を多く与えて自然に熱が下がるか見る", "verify", "発熱への対応を要確認"]], "note": {"label": "要確認", "tone": "verify", "text": "体温測定、受診の働きかけ、診断や経過確認まで行ったかは抜粋から分からない。"}},
  {"id": "record-29", "marks": [["歯は生えそろった", "signal", "10月23日の歯の状態"], ["まだ元気がなさそうだった", "signal", "訪問時の兆候"]], "note": {"label": "時系列の争点", "text": "10月23日には歯が生えそろったと記され、11月19日には3本抜け、もう1本がぐらつくとの報告があった。"}},
  {"id": "record-31", "marks": [["体温が高く", "signal", "発熱の兆候"], ["口と鼻の周りに伝染性膿痂疹があり喉も少し赤い", "signal", "感染と身体症状"], ["予防接種は見送った", "verify", "受診後の経過は要確認"]], "note": {"label": "要確認", "tone": "verify", "text": "投薬、再診、接種、診断の資料を得てリスク評価を更新したか。"}},
  {"id": "record-34", "marks": [["3本抜け、隣のもう1本もぐらついていた", "signal", "短期間に複数の歯が脱落"]], "note": {"label": "重要な争点", "text": "短期間に複数の歯が抜けるのは異常な傷の兆候で、歯ぎしりだけで説明せず、受診と原因を直ちに確認すべきだ。"}},
  {"id": "record-35", "marks": [["歯が3本抜けてもう1本がぐらつき", "signal", "続く歯の異変"], ["何か経験したためか分からない", "dispute", "再び過去の経験に言及"], ["劉の細やかな世話に感謝", "dispute", "写真に対する裁判所の見方との差"]], "note": {"label": "説明に疑問", "text": "過去の経験と結び付け、細やかな世話に感謝しているが、一審は同日の写真にさらなるやせ、額の新たなあざ、髪の薄さを認めた。訪問の有無ではなく、見えた兆候を説明と評価が十分反映したかが問題だ。"}},
  {"id": "record-36", "marks": [["まず歯が生えるのを待つ", "verify", "待つことにとどまる"], ["過去の刺激や不公平な扱い", "dispute", "歯科医の証言と食い違う伝聞"], ["てんかんなど", "dispute", "診断の裏付けなし"]], "note": {"label": "直接の矛盾", "text": "記録では歯科医の話として歯の脱落を歯ぎしりと過去の刺激に結び付けた。蔡函妤は歯ぎしりで説明できることを否定し、病院での検査を勧めたと証言した。"}},
  {"id": "record-38", "marks": [["月の中旬ごろの訪問", "verify", "訪問延期"]], "note": {"label": "争点", "tone": "verify", "text": "複数の歯が抜けた後に訪問を延期したのは当時の危険度に見合っていたか。"}},
  {"id": "record-39", "marks": [["かんだり歯ぎしりしたりして4本目の歯が抜けた", "signal", "4本目の脱落"]], "note": {"label": "重要な争点", "text": "4本目が抜けた後、すぐに受診やけがの調査、義務に基づく通告をした記載はない。"}},
  {"id": "record-40", "marks": [["激しい歯ぎしりで歯が4本抜けた", "dispute", "脱落原因を結論として伝える"], ["歯ぎしりには過去の刺激や不公平な扱いが関係した可能性がある", "dispute", "再び以前の養育に結び付ける"]], "note": {"label": "疑問点", "text": "祖母への説明で確認できる兆候と未確認の原因の推測が結び付けられた。"}},
  {"id": "record-43", "marks": [["トラウマ反応に見える", "dispute", "心理的原因の仮説"], ["遊戯療法が可能か", "verify", "相談への移行"]], "note": {"label": "中心的な争点", "text": "トラウマの仮説や遊戯療法の検討が、続く歯の脱落やけがへの緊急確認に取って代わったのか。"}},
  {"id": "record-44", "marks": [["一日中活気がなく食欲もなく、ほぼ飲食していなかった", "signal", "死亡当日の重大な兆候"], ["やや無理にミルクを飲み切らせた", "signal", "死亡前についての保育者の説明"], ["深夜0時におむつを替えようとして異変に気づき", "verify", "保育者が述べた時刻"]], "note": {"label": "資料間の食い違い", "text": "主に劉の事後説明による経過で、医学的死因や客観的な全経過とは言えない。救急記録、鑑定、ほかの供述と個別に照合する必要がある。"}},
];
treatmentHighlights.forEach((item) => {
  const entry = q("#" + item.id);
  const body = q(".record-body", entry);
  if (!body) return;
  const focus = [];
  item.marks.forEach(([phrase, tone, label]) => {
    highlightPhrase(body, phrase, tone, label); focus.push(label);
  });
  if (focus.length) {
    const line = document.createElement("div");
    line.className = "record-focus-line";
    line.innerHTML = "<b>要点</b>" + focus.map((label) => "<span>" + label.replaceAll("<","&lt;") + "</span>").join("");
    body.prepend(line);
  }
  if (item.note) {
    const isVerificationGap = item.note.tone === "verify";
    addHighlightComment(body, {
      ...item.note,
      label: isVerificationGap ? "確認不足" : "説明に疑問",
    });
    const summary = q("summary", entry);
    const badge = document.createElement("em");
    badge.className = "record-doubt-badge" + (isVerificationGap ? " verify" : "");
    badge.textContent = isVerificationGap ? "確認不足" : "説明に疑問";
    summary?.append(badge);
  }
});
const recordSearch = q("#recordSearch");
if (recordSearch) {
  const entries = qa(".treatment-entry");
  const status = q("#recordSearchStatus");
  const apply = () => {
    const term = normalize(recordSearch.value);
    let visible = 0;
    entries.forEach((entry) => {
      const show = !term || normalize(entry.textContent).includes(term);
      entry.hidden = !show;
      if (show) {
        visible++;
        if (term) entry.open = true;
      }
    });
    status.textContent = term
      ? "検索結果：" + visible + "件の支援記録"
      : "表示中：" + visible + "件";
  };
  recordSearch.addEventListener("input", apply);
  q("[data-clear-record-search]")?.addEventListener("click", () => {
    recordSearch.value = "";
    apply();
    recordSearch.focus();
  });
  qa("[data-record-toggle]").forEach((button) =>
    button.addEventListener("click", () => {
      const shouldOpen = button.dataset.recordToggle === "expand";
      entries.forEach((entry) => {
        if (!entry.hidden) entry.open = shouldOpen;
      });
    }),
  );
  apply();
}
qa(".message-row,.timeline-excerpt,.record-quote,.record-body").forEach((block) => {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "copy-evidence";
  button.textContent = "引用をコピー";
  button.setAttribute("aria-label", "本文と出典をコピー");
  button.addEventListener("click", async () => {
    const entry = block.closest(".treatment-entry");
    const row = q(".row-number", block)?.textContent;
    const speaker = q(".message-meta b", block)?.textContent;
    const time = entry
      ? q("summary time", entry)?.textContent
      : q("time", block)?.textContent;
    const serial = entry ? q("summary span", entry)?.textContent : "";
    const paragraphs = block.classList.contains("record-body")
      ? qa(":scope > p", block).map((item) => item.innerText).join("\n")
      : "";
    const body =
      paragraphs || q("p,q,blockquote", block)?.innerText || block.innerText;
    const citation = entry
      ? ["支援記録番号" + serial, time].filter(Boolean).join("｜")
      : [speaker, time, row ? row + "行目" : ""]
          .filter(Boolean)
          .join("｜");
    try {
      await navigator.clipboard.writeText(
        (citation ? citation + "\n" : "") +
          body.trim() +
          "\n出典：" +
          location.href.split("#")[0] +
          "\n繁体字中国語の原文 — " + document.querySelector(".translation-note a").href,
      );
      button.textContent = "コピーしました";
      setTimeout(() => (button.textContent = "引用をコピー"), 1600);
    } catch {
      button.textContent = "手動でコピーしてください";
    }
  });
  block.append(button);
});
refreshTimeline();

