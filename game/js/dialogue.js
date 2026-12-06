// dialogue.js — a small dialogue-graph runner plus every conversation in
// the game. Nodes are data with conditions and effects; the variable store
// is the game state, so Bram remembers what Wren promised, joked about, or
// apologised for, and his later lines read those flags back.
"use strict";
const Dialogue = (() => {
  let state = null;
  let onEnd = null;
  let queue = [];
  let currentChoices = null;
  let active = false;

  const box = () => document.getElementById("dialogue");
  const speakerEl = () => document.getElementById("speaker");
  const lineEl = () => document.getElementById("dialogue-line");
  const choicesEl = () => document.getElementById("choices");
  const hintEl = () => document.getElementById("dialogue-hint");

  function showLine(speaker, line) {
    active = true;
    box().hidden = false;
    speakerEl().textContent = speaker;
    speakerEl().className =
      speaker === "Wren" ? "wren" : speaker === "Harbour" ? "narrator" : "";
    lineEl().textContent = line;
    choicesEl().innerHTML = "";
    currentChoices = null;
    hintEl().style.visibility = "visible";
  }

  function showChoices(choices) {
    currentChoices = choices;
    choicesEl().innerHTML = "";
    hintEl().style.visibility = "hidden";
    choices.forEach((choice, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = `${index + 1}. ${choice.text}`;
      button.addEventListener("click", (event) => {
        event.stopPropagation();
        pick(index);
      });
      choicesEl().appendChild(button);
    });
  }

  function end() {
    active = false;
    box().hidden = true;
    queue = [];
    currentChoices = null;
    const done = onEnd;
    onEnd = null;
    if (done) done();
  }

  // A short scripted exchange: [[speaker, line], ...] then back to play.
  function saySequence(lines, gameState, done) {
    state = gameState;
    onEnd = done || null;
    queue = lines.slice();
    const [speaker, line] = queue.shift();
    showLine(speaker, line);
  }

  function gotoNode(id) {
    const node = NODES[id](state);
    if (node.effect) node.effect(state);
    showLine(node.speaker, node.line);
    const choices = (node.choices || []).filter(
      (choice) => !choice.if || choice.if(state));
    queue = node.next ? [{ node: node.next }] : [];
    if (choices.length) {
      // Choices appear after the line is read; Space reveals them.
      queue = [{ choices }];
    }
  }

  function startConversation(id, gameState, done) {
    state = gameState;
    onEnd = done || null;
    gotoNode(id);
  }

  function pick(index) {
    if (!currentChoices || !currentChoices[index]) return;
    const choice = currentChoices[index];
    HarbourAudio.click();
    if (choice.set) choice.set(state);
    if (choice.to === "end") { end(); return; }
    gotoNode(choice.to);
  }

  // Click / Space: advance a line, reveal choices, or finish.
  function advance() {
    if (!active || currentChoices) return false;
    HarbourAudio.click();
    const next = queue.shift();
    if (!next) { end(); return true; }
    if (next.choices) { showChoices(next.choices); return true; }
    if (next.node) { gotoNode(next.node); return true; }
    showLine(next[0], next[1]);
    return true;
  }

  function isActive() { return active; }
  function hasChoices() { return !!currentChoices; }

  // ---- The conversations -------------------------------------------------
  // Bram remembers: state.promise ("help" | "joke"), state.apologised,
  // state.wrongRings, and every puzzle flag, and says so out loud.
  const NODES = {
    bram_first: () => ({
      speaker: "Bram",
      line: "Mind the net, Wren. And before you ask — aye, I heard it too. Or rather, I didn't. The bell's gone silent, and the fog's coming in like it owns the place.",
      choices: [
        { text: "Then I'll fix it. Tell me what broke.",
          set: (s) => { s.promise = "help"; }, to: "bram_promise" },
        { text: "Silent bell, stranded ferry. Quiet evening, then.",
          set: (s) => { s.promise = "joke"; }, to: "bram_joke" },
        { text: "Is the Moth all right out there?",
          set: (s) => { s.promise = "help"; }, to: "bram_moth" },
      ],
    }),
    bram_promise: () => ({
      speaker: "Bram",
      line: "There's the apprentice I trained. Rope's snapped clean through up in the belfry — frayed for a month, and I kept meaning to see to it. That's on me.",
      next: "bram_explain",
    }),
    bram_joke: () => ({
      speaker: "Bram",
      line: "Quiet. Aye. The Moth's sitting in the mud with nine passengers and a cargo of eels, and my bell-ringer's doing jokes. I'll remember that one, Wren.",
      next: "bram_explain",
    }),
    bram_moth: () => ({
      speaker: "Bram",
      line: "She's heeled over on the flats, safe enough till the tide turns. But when the fog shuts the channel she'll need the bell to steer by, and the lantern to see the pier. Both. Tonight.",
      next: "bram_explain",
    }),
    bram_explain: () => ({
      speaker: "Bram",
      line: "Here's the shape of it. Spare rope and lantern oil are in that crate — lid's swollen shut, mind. The channel lantern's empty and its wick's damp through. And the bell only counts if you ring the harbour signal, same as the notice board says.",
      next: "bram_hub",
    }),
    bram_hub: (s) => ({
      speaker: "Bram",
      line: s.lanternLit && s.ropeAttached
        ? "Lantern lit, rope tied. All that's left is the signal itself, Wren. Ring it like the board says and bring her home."
        : "Ask, then. But the fog isn't waiting on either of us.",
      choices: [
        { text: "How do I get that crate open?",
          if: (st) => !st.crateOpen, to: "bram_crate" },
        { text: "What's wrong with the lantern, exactly?",
          if: (st) => !st.lanternLit, to: "bram_lantern" },
        { text: "Remind me of the bell signal.",
          to: "bram_signal" },
        { text: "I need a light for the lantern, Bram.",
          if: (st) => st.lanternOiled && st.wickDry && !st.hasMatches,
          to: "bram_matches" },
        { text: "Anything else I should know?",
          to: "bram_else" },
        { text: "I'll get to it.", to: "end" },
      ],
    }),
    bram_crate: () => ({
      speaker: "Bram",
      line: "Pry it. Something flat and stiff under the lid's lip. There's my iron tide ruler stuck in the mud by the gauge — it's flat, it's stiff, and it's been rude to me for years. Use it.",
      next: "bram_hub",
    }),
    bram_lantern: (s) => ({
      speaker: "Bram",
      line: !s.lanternOiled
        ? "Empty as a promise. Oil's in the crate with the rope. Fill her first, then worry about the wick — rain got in last night and it's damp as a dishcloth."
        : "Oil's in, good. But that wick won't catch while it's damp. Dry paper, wrapped round it, burns slow and even. There's last month's regatta poster on the notice board, bone dry under the eave.",
      next: "bram_hub",
    }),
    bram_signal: (s) => ({
      speaker: "Bram",
      line: s.readBoard
        ? "You read the board, same as me: three slow, one quick. That's 'channel open, steer for the bell'. Anything else tells the Moth to stay put — or worse, that she's somewhere she isn't."
        : "It's painted on the notice board for anyone who reads: three slow, one quick. Go and read it yourself; signals you half-remember are how ferries end up in gardens.",
      next: "bram_hub",
    }),
    bram_matches: (s) => ({
      speaker: "Bram",
      line: s.promise === "joke" && !s.apologised
        ? "Matches, is it. This from the comedian of the quiet evening. Nine passengers, a cargo of eels — and jokes. Say the word first, Wren."
        : s.promise === "help"
          ? "You said you'd fix it, and here you are fixing it. Take my storm matches — and mind, I count them."
          : "Aye, take the storm matches. You've earned them, joke and all.",
      choices: s.promise === "joke" && !s.apologised
        ? [
            { text: "Sorry, Bram. It wasn't funny. The Moth matters more.",
              set: (st) => { st.apologised = true; }, to: "bram_forgiven" },
            { text: "It was a little bit funny.",
              to: "bram_unforgiven" },
          ]
        : [{ text: "Thank you. I'll bring the tin back.",
             set: (st) => { st.giveMatches = true; }, to: "end" }],
    }),
    bram_forgiven: () => ({
      speaker: "Bram",
      line: "There she is. Apology accepted, and meant, I can tell. Storm matches, top pocket — and Wren? Ring her home.",
      choices: [
        { text: "Three slow, one quick. I remember.",
          set: (st) => { st.giveMatches = true; }, to: "end" },
      ],
    }),
    bram_unforgiven: () => ({
      speaker: "Bram",
      line: "Then the matches stay with the man who takes the Moth seriously. Come back when that's you.",
      next: "bram_hub",
    }),
    bram_else: (s) => ({
      speaker: "Bram",
      line: s.wrongRings > 0
        ? "Only this: the Moth heard that last signal of yours and answered confused. Three slow, one quick. The board, Wren. Read the board."
        : "Only this: the gull on the post has opinions about everyone, and the tide pool shows you the sky if you let it. Neither will ring the bell for you.",
      next: "bram_hub",
    }),
    bram_again: (s) => ({
      speaker: "Bram",
      line: s.lanternLit && s.ropeAttached
        ? "Everything's ready but the ringing. Up you go, bell-ringer."
        : s.promise === "joke" && !s.apologised
          ? "Back again. Still quiet out there, Wren. Still nine passengers. What do you need?"
          : "Back again. What do you need, Wren?",
      next: "bram_hub",
    }),

    // Ringing the bell: the signal is a story choice, not a timing test.
    ring_bell: (s) => ({
      speaker: "Wren",
      line: s.readBoard
        ? "New rope in both hands, lantern burning below, fog swallowing the channel. The board said it plain. How do I ring?"
        : "New rope in both hands, lantern burning below. I never did read that signal card properly. How do I ring?",
      choices: [
        { text: "Three slow, one quick — channel open, steer for the bell.",
          set: (st) => { st.ringChoice = "right"; }, to: "end" },
        { text: "One long peal, as loud as I can.",
          set: (st) => { st.ringChoice = "long"; }, to: "end" },
        { text: "Two quick, two slow — that sounds official.",
          set: (st) => { st.ringChoice = "wrong"; }, to: "end" },
      ],
    }),
  };

  return { saySequence, startConversation, advance, pick, isActive, hasChoices };
})();
