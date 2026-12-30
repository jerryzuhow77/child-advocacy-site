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
      const text = row.textContent;
      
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
  {
    section: "chen-liu",
    row: "100",
    marks: [["以前の保育者は厳しいはず、殴られたかも", "dispute", "未確認の帰属"]],
    note: { label: "疑問点", text: "これは介護者の推測です。このメッセージには画像が添付されておらず、以前の保育者 との照合も行われていません。" },
  },
  {
    section: "chen-liu",
    row: "101",
    marks: [["おそらくもっと伝統的な方法で", "dispute", "憶測を反映する"]],
    note: { label: "争点", text: "未検証の憶測が反響を呼んだ後、それはその後の異常を説明するための固定された枠組みになっていくのでしょうか?" },
  },
  {
    section: "chen-liu",
    row: "324",
    marks: [["発熱は続いていますか？彼は元気ですか？", "verify", "問い合わせはあるが確認と対応が必要"]],
    note: { label: "争点", tone: "verify", text: "メッセージは、追加の質問があることを示しています。診断、治療、経過観察の結果が得られたかどうかを確認する必要があります。" },
  },
  {
    section: "chen-liu",
    row: "325",
    marks: [
      ["今に至るまで鼻水が止まりません。", "signal", "持続的な身体症状"],
      ["アレルギーの問題でしょうね。", "dispute", "介護者の自己帰属"],
    ],
    note: { label: "疑問点", text: "持続的な症状は事実の報告です。 「アレルギー」は医学的にはまだ確認されていない属性です。" },
  },
  {
    section: "chen-liu",
    row: "372",
    marks: [
      ["歯が全部削られてしまった", "dispute", "歯を失う原因はまだ医学的に証明されていません"],
      ["歯はもう見つからない", "signal", "歯科に関する重大な警告"],
    ],
    note: { label: "重要な争点", text: "歯の喪失は、重大な識別可能な警告サインです。歯ぎしりが原因かどうかは、介護者の発言だけでは判断できません。" },
  },
  {
    section: "chen-liu",
    row: "376",
    marks: [["歯が抜けてしまうほど歯を磨くことはありません。", "signal", "介護者も異常事態だと思った"]],
  },
  {
    section: "chen-liu",
    row: "382",
    marks: [["もしかしたら歯自体が比較的脆いのかもしれない", "dispute", "医学的根拠のない推測"]],
    note: { label: "疑問点", text: "「歯がもろい」ということを会話で裏付ける診断や医療記録はありません。" },
  },
  {
    section: "chen-liu",
    row: "405",
    marks: [["それを行う前に、彼の奥の臼歯が生えてくるまで待たなければなりません", "verify", "検証される医療オーダーの言い換え"]],
    note: { label: "検証対象", tone: "verify", text: "それは、ただ一つの陳述書を保管するのではなく、歯科医の診療記録、紹介状、当日の患者の付き添い者の言葉などと照らし合わせて確認する必要があります。" },
  },
  {
    section: "chen-liu",
    row: "406",
    marks: [["したがって、今のところは待つだけです。", "dispute", "廃棄は待機を停止しました"]],
    note: { label: "争点", text: "義歯を待つことと、短期間に多数の歯を失った場合の怪我の原因を究明することは、別の問題です。" },
  },
  {
    section: "chen-liu",
    row: "409",
    marks: [["彼はこれまでに刺激を受けたり、不平等な扱いを受けたりした可能性があります", "dispute", "歯科医の証言と異なる発言"]],
    note: { label: "明確な矛盾", text: "歯科医は法廷で、歯ぎしりでこれほど重い歯の脱落が起こる可能性は低いと伝え、病院での検査を勧めたと証言しました。" },
  },
  {
    section: "chen-liu",
    row: "493",
    marks: [["4本目は噛み砕いて取り除きました。", "signal", "4本目の歯が抜けました"]],
    note: { label: "争点", text: "最初の 3 回の異常な落下が判明した後、4 回目の落下は直ちに治療、傷害の評価、または通知を引き起こしますか?" },
  },
  {
    section: "chen-liu",
    row: "496",
    marks: [["先月、4つ目も震えていると言っていたのを覚えています", "verify", "既知の持続的な歯科アラート"]],
  },
  {
    section: "chen-grandmother",
    row: "023",
    marks: [
      ["額に痣がある", "signal", "目に見える身体の警告サイン"],
      ["走行中にぶつかってしまいました", "dispute", "介護者の発言はまだ検証されていない"],
      ["食欲不振", "signal", "食事と外見に関する警告"],
      ["眠りたいから無邪気な表情", "dispute", "写真の見た目の説明"],
    ],
    note: { label: "争点", text: "母方の祖母は打撲、体重減少、表情変化の原因について説明を受け、同じ一連の写真に対する法廷の解釈では、これらの写真は検出可能な異常として挙げられていました。" },
  },
  {
    section: "chen-grandmother",
    row: "040",
    marks: [
      ["現在歯が4本抜け落ちています。", "signal", "歯科に関する重大な警告"],
      ["彼はこれまでに刺激を受けたり、不平等な扱いを受けたりした可能性があります", "dispute", "前眼部ケアに戻る原因"],
      ["おそらくこれらの要因が原因であると考えられます", "dispute", "決定的な帰属"],
    ],
    note: { label: "疑問点", text: "母方の祖母は最終声明を受け取りました。また、歯ぎしりが重度の歯の喪失を引き起こしたことを否定し、紹介を勧めた歯科医の証言も見られなかった。" },
  },
  {
    section: "chen-grandmother",
    row: "084",
    marks: [["この件について、現段階で以前の保育者と議論するのは適切ではない。", "verify", "遅延に依存しない情報源"]],
    note: { label: "証拠の限界", tone: "boundary", text: "この文だけでは妨害を証明することはできません。問題は、独立した情報源としての以前の保育者が尋問されたときのことだ。" },
  },
  {
    section: "chen-liu",
    row: "541",
    marks: [["大丈夫ですか", "verify", "死後の注意の順序"]],
    note: { label: "証拠の限界", tone: "boundary", text: "挨拶や連絡の順序について議論することはできますが、無関心、共謀、または意図性を単一の文から推測することはできません。" },
  },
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
  { id: "record-17", marks: [["先代保育者の方が厳しいのではないかと推測", "dispute", "事前帰属が未検証"]], note: { label: "疑問点", text: "これは推測です。判決を読むと、陳尚潔は実際にそれを見ていないし、それを裏付ける写真やビデオも見ていないことがわかります。" } },
  { id: "record-21", marks: [["劉姓の子どもは過去に活動不足だったのかもしれませんね。", "dispute", "事前帰属が未検証"]], note: { label: "疑問点", text: "再び過去のケアを示唆する憶測が飛び交いますが、抜粋された内容は以前の保育者や客観的な記録で検証されていません。" } },
  { id: "record-24", marks: [["大きなあざ", "signal", "大きな打撲傷が見られる"], ["これまでに何か経験したことがありますか？", "dispute", "怪我の原因は過去の経験にあった"]], note: { label: "核心的な問題", text: "大きなアザを見た後、写真や医療情報を入手し、家庭訪問または通知レベルを上げましたか？" } },
  { id: "record-26", marks: [["他に特別な事情はありません", "dispute", "未解決の怪我による緊張"]], note: { label: "矛盾・緊張", text: "9月の大きな打撲傷はまだ追跡する必要があるが、10月の記録は「他に特別な状況はなかった」として終了した。" } },
  { id: "record-28", marks: [["まずお風呂に入り、水をたくさん飲ませて、自然に体温が下がるかどうかを確認してください。", "verify", "発熱治療は追跡する必要がある"]], note: { label: "検証対象", tone: "verify", text: "体温を測定し、治療を促し、診断と経過観察の結果を得るまで、完全な閉ループは抜粋では見られません。" } },
  { id: "record-29", marks: [["歯がいっぱいです", "signal", "10月23日の歯科状態"], ["まだあまり精力的に見えません", "signal", "家庭訪問 目に見える警告"]], note: { label: "時間紛争", text: "10月23日になっても、歯が詰まっていることが記録されていました。 11月19日、歯が3本抜け、もう1本が震えていると報告された。" } },
  { id: "record-31", marks: [["体温が高い", "signal", "発熱警報"], ["口と鼻に膿疱性発疹があり、喉が少し赤くなっています。", "signal", "感染症と身体症状"], ["まだ予防接種を受けていない", "verify", "医学的経過観察の確認が必要"]], note: { label: "検証対象", tone: "verify", text: "投薬、再診、ワクチン、診断データが取得され、それに応じてリスク評価が更新されていますか?" } },
  { id: "record-34", marks: [["歯が3本抜けて、その隣にもう1本の歯がぶら下がっていました。", "signal", "短期間に多くの歯を失う"]], note: { label: "重要な争点", text: "短期間に多数の歯が失われた場合は、異常な損傷の危険信号です。歯ぎしりだけでは説明がつかないので、直ちに治療と怪我の原因を確認する必要があります。" } },
  { id: "record-35", marks: [["歯が3本失われ、もう1本の歯がすでに揺れています。", "signal", "継続的な歯科アラート"], ["劉姓の子どもに起こったことのせいなのかはわかりません", "dispute", "再び過去の経験に戻る"], ["劉彩萱さん、お世話になりありがとうございました", "dispute", "写真の見た目の解釈で緊張感を生み出す"]], note: { label: "説明に疑問", text: "この記事は、歯の喪失などの異常を過去の経験と再び結び付け、「慎重なケア」で締めくくっています。しかし、同日の裁判所の写真に対する解釈には、皮膚が薄く、額のあざが増え、髪の毛が薄くなっていたことが含まれていた。疑問なのは、記録の説明と評価が目に見える警告の兆候を完全に反映しているかどうかであり、家庭訪問の発生を否定しているかどうかではない。" } },
  { id: "record-36", marks: [["まずは劉姓の子どもに歯が生えるのを待ちます", "verify", "廃棄は待機を停止しました"], ["どのような刺激や不平等な扱いを受けましたか？", "dispute", "歯科医の証言に反する"], ["てんかんなどの", "dispute", "診断証拠が見つからない"]], note: { label: "明確な矛盾", text: "支援記録には歯科医が歯の脱落と激しい歯ぎしりや過去の刺激を関連付けたと記されています。一方、歯科医の蔡函妤は法廷で、歯ぎしりだけではこれほど重い歯の脱落を説明できないと明確に否定し、病院で検査を受けるよう勧めたと証言しました。" } },
  { id: "record-38", marks: [["今月中旬頃 家庭訪問", "verify", "家庭訪問が遅れました"]], note: { label: "争点", tone: "verify", text: "すでにかなりの数の歯を失った後、家庭訪問 の延期は当時のリスクのレベルと一致していましたか?" } },
  { id: "record-39", marks: [["4本目の歯を噛み砕いて失ってしまいました。", "signal", "4本目の歯が抜けました"]], note: { label: "重要な争点", text: "4本目の歯が再び抜け落ちた後、記録には、直ちに治療が行われず、傷害の調査も、責任の通知も行われなかったことが示されている。" } },
  { id: "record-40", marks: [["ひどい歯ぎしりで歯を4本失いました。", "dispute", "歯を失う原因についての結論"], ["特別な刺激や不平等な扱いを経験したことがあるかもしれません。", "dispute", "原因はやはりフロントエンドケアにある"]], note: { label: "疑問点", text: "母方の祖母 に中継されると、事実の警告が原因に関する未確認の推測と組み合わされました。" } },
  { id: "record-43", marks: [["トラウマ反応っぽい", "dispute", "心因性仮説"], ["遊び療法の可能性", "verify", "処分は相談に変わる"]], note: { label: "核心的な問題", text: "トラウマ仮説と遊び療法は、連続的な歯の喪失と身体的損傷の緊急検査に取って代わられたのでしょうか?" } },
  { id: "record-44", marks: [["活動性が低く、食欲がなく、一日を通して食べ物や水もほとんど摂りません。", "signal", "死亡日の重大な生命警告"], ["劉姓の子どもに粉ミルクを飲ませるのはちょっと強引", "signal", "死亡前の介護者の声明"], ["夕方12時に劉姓の子どものおむつを交換しなければならなくなったとき、劉姓の子どもの異常を発見しました。", "verify", "介護者の声明からの時点"]], note: { label: "ソースの競合", text: "この記録の時系列は主に劉彩萱の事後の供述に基づきます。医学的な死因や完全な客観的経過を示すものではありません。救急記録、鑑定結果、他の供述と個別に照合する必要があります。" } },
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
          location.href.split("#")[0],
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

