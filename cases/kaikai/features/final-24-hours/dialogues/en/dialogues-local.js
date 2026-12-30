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
    marks: [["The former nanny must have been strict and may have beaten him.", "dispute", "Unverified attribution"]],
    note: { label: "Question", text: "This is the caregiver's speculation; there is no image attached to this message, and there is no cross-check with the previous nanny." },
  },
  {
    section: "chen-liu",
    row: "101",
    marks: [["Maybe in a more traditional way", "dispute", "Echo the speculation"]],
    note: { label: "Issue", text: "After unverified speculation is echoed, does it gradually become a fixed framework to explain subsequent anomalies?" },
  },
  {
    section: "chen-liu",
    row: "324",
    marks: [["Does the fever continue? Is he doing well?", "verify", "There are inquiries but still need to be verified and dealt with"]],
    note: { label: "Issue", tone: "verify", text: "The message shows that there is a follow-up question; it is still necessary to check whether the diagnosis, treatment and follow-up results have been obtained." },
  },
  {
    section: "chen-liu",
    row: "325",
    marks: [
      ["The runny nose has never stopped until now.", "signal", "persistent physical symptoms"],
      ["It must be an allergy problem.", "dispute", "caregiver self-attribution"],
    ],
    note: { label: "Question", text: "Persistent symptoms are a factual report; \"allergy\" is an attribution that has yet to be medically confirmed." },
  },
  {
    section: "chen-liu",
    row: "372",
    marks: [
      ["All the teeth were ground down", "dispute", "The cause of tooth loss is yet to be medically verified"],
      ["The tooth can no longer be found", "signal", "Major Dental Alert"],
    ],
    note: { label: "Key issue", text: "Tooth loss is a major and identifiable warning sign; whether it is caused by teeth grinding cannot be determined solely by the caregiver's statement." },
  },
  {
    section: "chen-liu",
    row: "376",
    marks: [["It won’t grind your teeth to the point of falling out.", "signal", "The caregiver also thought the situation was abnormal"]],
  },
  {
    section: "chen-liu",
    row: "382",
    marks: [["Maybe its teeth themselves are relatively fragile", "dispute", "Presumption without medical basis"]],
    note: { label: "Question", text: "\"Teeth are fragile\" has no diagnosis or medical records to support it in the conversation." },
  },
  {
    section: "chen-liu",
    row: "405",
    marks: [["You have to wait until his back molars grow in before you can do it", "verify", "Paraphrasing medical orders to be verified"]],
    note: { label: "To be verified", tone: "verify", text: "It should be checked with the dentist’s medical records, referral recommendations and the words of the person accompanying the patient on the day, rather than just keeping a single statement." },
  },
  {
    section: "chen-liu",
    row: "406",
    marks: [["So for now, we just have to wait.", "dispute", "Disposal stopped waiting"]],
    note: { label: "Issue", text: "Waiting for dentures and tracking down the cause of injuries caused by a large number of teeth being lost in a short period of time are two different issues." },
  },
  {
    section: "chen-liu",
    row: "409",
    marks: [["It may be that he has been stimulated or treated unequally before", "dispute", "A statement that differs from the dentist’s testimony"]],
    note: { label: "Direct contradiction", text: "The dentist testified that she had explained that grinding was unlikely to cause tooth loss of this severity and had recommended a hospital examination." },
  },
  {
    section: "chen-liu",
    row: "493",
    marks: [["I got rid of the fourth one by biting and grinding it.", "signal", "The fourth tooth fell out"]],
    note: { label: "Issue", text: "After the first three abnormal drops are known to fall, does the fourth drop trigger immediate medical treatment, injury assessment or notification?" },
  },
  {
    section: "chen-liu",
    row: "496",
    marks: [["I remember last month you said that the fourth one was also shaking", "verify", "Known persistent dental alerts"]],
  },
  {
    section: "chen-grandmother",
    row: "023",
    marks: [
      ["There is a bruise on the forehead", "signal", "Visible body warning signs"],
      ["I bumped into it while running", "dispute", "The caregiver’s statement remains to be verified"],
      ["Poor appetite", "signal", "Diet and Appearance Warnings"],
      ["I want to sleep, so my expression looks innocent", "dispute", "Explanation of the photo's appearance"],
    ],
    note: { label: "Issue", text: "Grandma received explanations for the causes of bruises, weight loss, and changes in expression; the court's interpretation of the same set of photos listed them as detectable abnormalities." },
  },
  {
    section: "chen-grandmother",
    row: "040",
    marks: [
      ["Currently four teeth have fallen out.", "signal", "Major Dental Alert"],
      ["It may be that he has been stimulated or treated unequally before", "dispute", "Causes return to anterior segment care"],
      ["It is probably caused by these factors", "dispute", "conclusive attribution"],
    ],
    note: { label: "Question", text: "Grandma received a concluding statement; she did not also see the dentist’s testimony denying that grinding teeth caused severe tooth loss and recommending referral." },
  },
  {
    section: "chen-grandmother",
    row: "084",
    marks: [["It is not appropriate to discuss this matter with the former nanny at this stage.", "verify", "Delay independent information sources"]],
    note: { label: "Limits of the evidence", tone: "boundary", text: "This sentence alone does not prove obstruction; the issue is when the former nanny was questioned as an independent source of information." },
  },
  {
    section: "chen-liu",
    row: "541",
    marks: [["are you ok", "verify", "Order of attention after death"]],
    note: { label: "Limits of the evidence", tone: "boundary", text: "The sequence of greetings and contact can be discussed, but indifference, collusion or intentionality cannot be inferred from a single sentence." },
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
  { id: "record-17", marks: [["I guess the previous nanny might have been stricter", "dispute", "Unverified prior attribution"]], note: { label: "Question", text: "This is speculation; the reading of the judgment shows that Chen Shang-jie did not see it in person, nor did he see photos or videos to support it." } },
  { id: "record-21", marks: [["I guess the child surnamed Liu may have had insufficient activity in the past.", "dispute", "Unverified prior attribution"]], note: { label: "Question", text: "Speculation again points to past care, but the excerpt shows no forward nanny or objective record verification." } },
  { id: "record-24", marks: [["A big bruise", "signal", "Seeing large bruises"], ["Have you experienced anything before?", "dispute", "The injury was directed to the previous experience"]], note: { label: "core issues", text: "After seeing large bruises, do you obtain photos and medical information and increase the level of visits or notifications?" } },
  { id: "record-26", marks: [["There are no other special circumstances", "dispute", "Tension with unresolved injuries"]], note: { label: "Contradiction/tension", text: "Large bruises in September still need to be tracked, but the record in October ended with \"no other special circumstances.\"" } },
  { id: "record-28", marks: [["Let him take a bath first and drink plenty of water to see if he can cool down naturally.", "verify", "Fever treatment to be tracked"]], note: { label: "To be verified", tone: "verify", text: "Whether to measure body temperature, urge medical treatment, and obtain diagnosis and follow-up results, the complete closed loop is not seen in the excerpt." } },
  { id: "record-29", marks: [["The teeth are full", "signal", "Dental status on October 23"], ["Still doesn’t look very energetic", "signal", "Visible warning signs during visits"]], note: { label: "time dispute", text: "On October 23, it was still recorded that the teeth were full; on November 19, it was reported that three teeth had fallen out and another one was shaking." } },
  { id: "record-31", marks: [["High body temperature", "signal", "Fever warning"], ["There is a pustule rash on the mouth and nose, and the throat is a little red.", "signal", "Infections and physical symptoms"], ["Not vaccinated yet", "verify", "Medical follow-up to be confirmed"]], note: { label: "To be verified", tone: "verify", text: "Are medication, follow-up visits, vaccines and diagnostic data obtained and risk assessments updated accordingly?" } },
  { id: "record-34", marks: [["Three teeth fell out, and there was another tooth hanging next to it.", "signal", "Losing a lot of teeth in a short period of time"]], note: { label: "Key issue", text: "A large number of teeth lost in a short period of time is a warning sign of abnormal injuries; it cannot be explained by grinding teeth alone, and medical treatment and the cause of the injury should be verified immediately." } },
  { id: "record-35", marks: [["Three teeth have been lost, and another tooth is already shaking.", "signal", "Continuous Dental Alert"], ["Not sure if it's because of what happened to the child surnamed Liu", "dispute", "Returning to past experiences again"], ["Thanks to Liu Tsai-hsuan for taking good care of me", "dispute", "Creates tension with interpretation of photo appearance"]], note: { label: "Account in question", text: "This article once again linked the abnormality such as tooth loss to past experiences, and concluded with \"careful care\"; however, the court's interpretation of the photo on the same day included thinner skin, more bruises on the forehead, and thinning hair. What is questionable is whether the interpretation and evaluation of the records fully reflect the visible warning signs, not whether they deny that the visit occurred." } },
  { id: "record-36", marks: [["Waiting for the child surnamed Liu to grow teeth first", "verify", "Disposal stopped waiting"], ["What stimulation or unequal treatment were received?", "dispute", "Contrary to the dentist's testimony"], ["such as epilepsy", "dispute", "No diagnostic evidence found"]], note: { label: "Direct contradiction", text: "The case note attributes to the dentist a link between the tooth loss, severe grinding and earlier distress. In court, dentist Cai Hanyu expressly rejected grinding as a sufficient explanation for such severe tooth loss and testified that she had recommended a hospital examination." } },
  { id: "record-38", marks: [["Schedule a visit in the middle of the month", "verify", "Visit postponed"]], note: { label: "Issue", tone: "verify", text: "After extensive tooth loss has occurred, is delaying the visit appropriate to the risk level at the time?" } },
  { id: "record-39", marks: [["I lost my fourth tooth by biting and grinding it.", "signal", "The fourth tooth fell out"]], note: { label: "Key issue", text: "After the fourth tooth fell out again, records showed no immediate medical treatment, injury investigation or liability notification." } },
  { id: "record-40", marks: [["I lost four teeth due to severe teeth grinding.", "dispute", "A concluding statement about the causes of tooth loss"], ["It may be that you have experienced special stimulation or unequal treatment.", "dispute", "The cause again points to front-end care"]], note: { label: "Question", text: "When relayed to my grandmother, the warning facts were combined with unconfirmed speculations about the cause." } },
  { id: "record-43", marks: [["Looks like a trauma reaction", "dispute", "psychogenic hypothesis"], ["Possibility of play therapy", "verify", "Disposal turns to consultation"]], note: { label: "core issues", text: "Have the trauma hypothesis and play therapy replaced the urgent examination of serial tooth loss and physical injuries?" } },
  { id: "record-44", marks: [["Low activity, no appetite, and almost no food or water throughout the day", "signal", "Major life warning on the day of death"], ["A bit forced to make the child surnamed Liu drink the formula milk", "signal", "Caregiver Statement Before Death"], ["When I had to change the child surnamed Liu's diaper at 12 o'clock in the evening, I found something was wrong with the child surnamed Liu.", "verify", "Time points from caregiver statements"]], note: { label: "source conflict", text: "This chronology relies chiefly on Liu Tsai-hsuan’s later account. It does not establish the medical cause of death or a complete, objective timeline. Compare it separately with the emergency records, expert findings and other statements." } },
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
          location.href.split("#")[0],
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

