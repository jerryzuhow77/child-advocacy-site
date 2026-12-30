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
      status.textContent = "Ready to search";
      return;
    }
    const matches = searchable.filter((item) =>
      normalize(item.textContent).includes(term),
    );
    status.textContent = "Found " + matches.length + " matches";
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
          '</span><span class="date-group-count"></span><span class="date-group-hint">Show messages</span>';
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
    q(".date-group-count", group).textContent = dayRows.length + " entries";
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
        shown.length + "／" + qa(".message-row", group).length + " entries";
      if ((term || dialogueFilter !== "all" || month !== "all") && shown.length)
        group.open = true;
    });
    status.textContent = "Showing " + visible + " messages";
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
  label.textContent = note.label + " — ";
  comment.append(label, document.createTextNode(note.text));
  root.append(comment);
};
const findDialogueRow = (section, row) =>
  qa("#" + section + " .message-row").find(
    (item) => q(".row-number", item)?.textContent.trim() === row,
  );
const dialogueHighlights = [
  {"section": "chen-liu", "row": "100", "marks": [["his previous caregiver was probably strict and may have hit him", "dispute", "Unverified attribution"]], "note": {"label": "Open question", "text": "This is the caregiver’s speculation. The message includes no images and shows no check with the previous caregiver."}},
  {"section": "chen-liu", "row": "101", "marks": [["Maybe she used more traditional methods", "dispute", "Echoing speculation"]], "note": {"label": "Issue", "text": "Did agreeing with an unverified idea gradually make it the standard explanation for later changes?"}},
  {"section": "chen-liu", "row": "324", "marks": [["Did his fever continue? Is he all right?", "verify", "Follow-up question, action still to check"]], "note": {"label": "Issue", "tone": "verify", "text": "The question is documented. Were the diagnosis, treatment and follow-up results obtained?"}},
  {"section": "chen-liu", "row": "325", "marks": [["his nose hasn’t stopped running since he arrived", "signal", "Persistent symptom"], ["Maybe he’s prone to allergies", "dispute", "Caregiver’s own explanation"]], "note": {"label": "Open question", "text": "The symptom was reported. The suggested allergy still needed medical confirmation."}},
  {"section": "chen-liu", "row": "372", "marks": [["he ground his teeth right out", "dispute", "Cause requires medical verification"], ["I couldn’t find the teeth", "signal", "Serious dental warning"]], "note": {"label": "Major issue", "text": "Tooth loss is a serious, verifiable sign. The caregiver’s account alone cannot establish grinding as the cause."}},
  {"section": "chen-liu", "row": "376", "marks": [["never enough to lose teeth", "signal", "Caregiver recognises an unusual event"]]},
  {"section": "chen-liu", "row": "382", "marks": [["Maybe his teeth are just more fragile", "dispute", "Speculation without medical support"]], "note": {"label": "Open question", "text": "The exchange cites no diagnosis or chart supporting fragile teeth."}},
  {"section": "chen-liu", "row": "405", "marks": [["wait until his back molars come in", "verify", "Check reported dental advice"]], "note": {"label": "To be verified", "tone": "verify", "text": "Compare the account with the dentist’s chart, referral advice and those present at the visit."}},
  {"section": "chen-liu", "row": "406", "marks": [["So we wait for now", "dispute", "Waiting as the response"]], "note": {"label": "Issue", "text": "Waiting for dentures and investigating the injury behind rapid tooth loss are separate issues."}},
  {"section": "chen-liu", "row": "409", "marks": [["some past distress or unequal treatment", "dispute", "Differs from the dentist’s testimony"]], "note": {"label": "Direct contradiction", "text": "The dentist testified that she had explained that grinding was unlikely to cause such severe tooth loss and had advised hospital examination."}},
  {"section": "chen-liu", "row": "493", "marks": [["lost his fourth tooth biting and grinding", "signal", "Fourth tooth lost"]], "note": {"label": "Issue", "text": "With three abnormal losses already known, did a fourth prompt immediate treatment, injury assessment or reporting?"}},
  {"section": "chen-liu", "row": "496", "marks": [["I remember you saying last month that the fourth one was loose too", "verify", "Earlier warning known"]]},
  {"section": "chen-grandmother", "row": "023", "marks": [["bruise on his forehead", "signal", "Visible physical sign"], ["a bump while running", "dispute", "Caregiver’s explanation needs checking"], ["his appetite is down", "signal", "Appetite and appearance"], ["He was sleepy when I visited, so he looks very innocent", "dispute", "Interpreting the photographs"]], "note": {"label": "Issue", "text": "The grandmother received explanations for bruising, weight loss and expression. The court identified visible changes in those same photos."}},
  {"section": "chen-grandmother", "row": "040", "marks": [["four teeth have now fallen out", "signal", "Serious dental warning"], ["past distress or unequal treatment", "dispute", "Attributed to earlier care"], ["those factors are very likely the cause", "dispute", "Conclusion about causation"]], "note": {"label": "Open question", "text": "The grandmother heard a conclusion. This account omitted the dentist’s reservations about grinding and her recommendation for referral, described in testimony."}},
  {"section": "chen-grandmother", "row": "084", "marks": [["I don’t think this is the right time to discuss it with the previous caregiver", "verify", "Independent enquiry deferred"]], "note": {"label": "Limits of the evidence", "tone": "boundary", "text": "This alone does not prove obstruction. When was the previous caregiver consulted as an independent source?"}},
  {"section": "chen-liu", "row": "541", "marks": [["Are you all right?", "verify", "Order of concerns after the death"]], "note": {"label": "Limits of the evidence", "tone": "boundary", "text": "The order of the greeting and request can be discussed. One sentence cannot establish indifference, collusion or intent."}},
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
  {"id": "record-17", "marks": [["speculation that his previous caregiver might have been strict", "dispute", "Unverified attribution to earlier care"]], "note": {"label": "Open question", "text": "This was speculation. According to the judgment Chen neither saw it herself nor saw supporting photos or video."}},
  {"id": "record-21", "marks": [["she wondered if he had had too little exercise", "dispute", "Unverified attribution to earlier care"]], "note": {"label": "Open question", "text": "The suggestion again concerns previous care. The excerpt shows no check with the previous caregiver or objective records."}},
  {"id": "record-24", "marks": [["such a large bruise", "signal", "Large bruise seen directly"], ["whether something had happened to him before", "dispute", "Attention turns to earlier experiences"]], "note": {"label": "Central issue", "text": "After seeing the large bruise, did anyone obtain photos and medical records, intensify visits or escalate reporting?"}},
  {"id": "record-26", "marks": [["nothing else unusual", "dispute", "Injury still unresolved"]], "note": {"label": "Conflicting accounts", "text": "The September bruise still needed follow-up when the October note ended with “nothing else unusual”."}},
  {"id": "record-28", "marks": [["gave him a bath and more water to see if his temperature would come down naturally", "verify", "Follow-up on fever needed"]], "note": {"label": "To be verified", "tone": "verify", "text": "The excerpt does not establish whether anyone measured the fever, urged medical care or obtained a diagnosis and follow-up results."}},
  {"id": "record-29", "marks": [["All his teeth had come in", "signal", "Dental status on 23 October"], ["still looked listless", "signal", "Warning sign during visit"]], "note": {"label": "Timing in dispute", "text": "All teeth were reportedly in on 23 October. On 19 November three were missing and a fourth was loose."}},
  {"id": "record-31", "marks": [["elevated temperature", "signal", "Fever warning"], ["impetigo around his mouth and nose and a slightly red throat", "signal", "Infection and symptoms"], ["no vaccination that day", "verify", "Medical follow-up pending"]], "note": {"label": "To be verified", "tone": "verify", "text": "Were medication, follow-up, vaccination and diagnosis records obtained and used to reassess risk?"}},
  {"id": "record-34", "marks": [["three teeth missing and another loose beside them", "signal", "Rapid loss of several teeth"]], "note": {"label": "Major issue", "text": "Rapid loss of several teeth can signal injury. Treatment and cause needed immediate verification beyond the suggestion of grinding."}},
  {"id": "record-35", "marks": [["three teeth gone and another loose", "signal", "Continuing dental warning"], ["wondered whether he had been through something", "dispute", "Another link to earlier experience"], ["thanked Liu for her attentive care", "dispute", "Contrast with the court’s reading of the photos"]], "note": {"label": "Account in question", "text": "The entry links changes to earlier experiences and thanks Liu for attentive care. In photos from the same day the court saw further weight loss, renewed forehead bruising and thinning hair. The question is how fully the note reflected visible signs, not whether the visit took place."}},
  {"id": "record-36", "marks": [["waiting for his teeth to come in", "verify", "Waiting as the response"], ["past distress or unequal treatment", "dispute", "Conflicts with dental testimony"], ["such as epilepsy", "dispute", "No supporting diagnosis shown"]], "note": {"label": "Direct contradiction", "text": "The note links tooth loss to grinding and earlier distress in a reported dental account. Tsai’s testimony disputed grinding as a sufficient explanation and described advice to seek hospital assessment."}},
  {"id": "record-38", "marks": [["a visit around mid-month", "verify", "Visit deferred"]], "note": {"label": "Issue", "tone": "verify", "text": "Was deferring the visit proportionate to the risk after several teeth had been lost?"}},
  {"id": "record-39", "marks": [["lost a fourth tooth through biting and grinding", "signal", "Fourth tooth lost"]], "note": {"label": "Major issue", "text": "After the fourth loss, the entry shows no immediate medical attention, injury enquiry or mandatory report."}},
  {"id": "record-40", "marks": [["severe grinding had caused the loss of four teeth", "dispute", "Cause stated as a conclusion"], ["past distress or unequal treatment might explain the grinding", "dispute", "Attributed to earlier care"]], "note": {"label": "Open question", "text": "The account given to the grandmother combined a verifiable warning sign with speculation about its cause."}},
  {"id": "record-43", "marks": [["resembled trauma responses", "dispute", "Psychological hypothesis"], ["whether play therapy was possible", "verify", "Turning to counselling"]], "note": {"label": "Central issue", "text": "Did the trauma hypothesis and possible play therapy displace urgent checks on repeated tooth loss and injuries?"}},
  {"id": "record-44", "marks": [["listless, with no appetite and almost nothing to eat or drink all day", "signal", "Critical signs on the day of death"], ["used some force to get him to finish his formula", "signal", "Caregiver’s account of events before death"], ["At midnight she noticed something wrong while going to change his nappy", "verify", "Time given by the caregiver"]], "note": {"label": "Conflicting sources", "text": "This timeline draws mainly on Liu’s later account. It establishes neither the medical cause of death nor a complete objective chronology. Check it separately against emergency records, expert findings and other statements."}},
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
    line.innerHTML = "<b>Key points</b>" + focus.map((label) => "<span>" + label.replaceAll("<","&lt;") + "</span>").join("");
    body.prepend(line);
  }
  if (item.note) {
    const isVerificationGap = item.note.tone === "verify";
    addHighlightComment(body, {
      ...item.note,
      label: isVerificationGap ? "Verification gap" : "Account in question",
    });
    const summary = q("summary", entry);
    const badge = document.createElement("em");
    badge.className = "record-doubt-badge" + (isVerificationGap ? " verify" : "");
    badge.textContent = isVerificationGap ? "Verification gap" : "Account in question";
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
      ? "Found " + visible + " case notes"
      : "Showing " + visible + " entries";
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
  button.textContent = "Copy citation";
  button.setAttribute("aria-label", "Copy text and source");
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
      ? ["Case note no. " + serial, time].filter(Boolean).join("｜")
      : [speaker, time, row ? "Row " + row : ""]
          .filter(Boolean)
          .join("｜");
    try {
      await navigator.clipboard.writeText(
        (citation ? citation + "\n" : "") +
          body.trim() +
          "\nSource: " +
          location.href.split("#")[0] +
          "\nTraditional Chinese original — " + document.querySelector(".translation-note a").href,
      );
      button.textContent = "Copied";
      setTimeout(() => (button.textContent = "Copy citation"), 1600);
    } catch {
      button.textContent = "Copy manually";
    }
  });
  block.append(button);
});
refreshTimeline();

