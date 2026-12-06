// puzzles.js — the hotspots and the puzzle chain. Every step is solved
// from a story clue (Bram's words, the notice board), never by combining
// everything with everything: ruler pries the swollen crate, crate holds
// rope and oil, dry poster saves the damp wick, Bram's matches light the
// lantern, rope re-rigs the bell, and the board's signal brings the Moth in.
"use strict";
const Puzzles = (() => {
  function create(state, api) {
    const examined = {};

    const hotspots = [
      { id: "bram", label: "Bram the ferryman", verb: "Talk to",
        rect: [238, 396, 168, 196], ring: [318, 428], walkTo: 452 },
      { id: "bell", label: "harbour bell tower", verb: "Use",
        rect: [968, 36, 196, 452], ring: [1062, 152], walkTo: 936 },
      { id: "lantern", label: "channel lantern", verb: "Use",
        rect: [516, 296, 118, 140], ring: [596, 352], walkTo: 548 },
      { id: "board", label: "harbour notice board", verb: "Read",
        rect: [678, 328, 142, 168], ring: [749, 390], walkTo: 749 },
      { id: "crate", label: "swollen crate", verb: "Open",
        rect: [792, 436, 190, 154], ring: [920, 482], walkTo: 872 },
      { id: "boat", label: "upturned boat Pipit", verb: "Look at",
        rect: [356, 486, 228, 100], ring: [468, 530], walkTo: 468 },
      { id: "gauge", label: "tide gauge and pool", verb: "Look at",
        rect: [56, 418, 228, 196], ring: [184, 556], walkTo: 248 },
      { id: "gull", label: "gull with opinions", verb: "Look at",
        rect: [26, 446, 88, 64], ring: [66, 468], walkTo: 140 },
      { id: "ferry", label: "ferry Moth, aground", verb: "Look at",
        rect: [66, 318, 392, 142], ring: [258, 398], walkTo: 330 },
    ];

    function again(id) {
      examined[id] = (examined[id] || 0) + 1;
      return examined[id] > 1;
    }

    function objective() {
      if (state.ended) return "Objective: bring the Moth home. Done, bell-ringer.";
      if (!state.metBram) return "Objective: find out why the harbour bell is silent.";
      if (!state.crateOpen) return "Objective: pry the swollen crate — something flat and stiff.";
      if (!state.ropeAttached && !state.lanternLit)
        return "Objective: re-rig the bell rope and get the channel lantern lit.";
      if (!state.lanternLit) return "Objective: light the channel lantern — oil, dry wick, a flame.";
      if (!state.ropeAttached) return "Objective: tie the spare rope to the harbour bell.";
      return "Objective: ring the harbour signal — the notice board knows it.";
    }

    function talkToBram() {
      const first = !state.metBram;
      state.metBram = true;
      api.talk(first ? "bram_first" : "bram_again", () => {
        if (state.giveMatches && !state.hasMatches) {
          state.giveMatches = false;
          state.hasMatches = true;
          Inventory.give(state, "matches");
          api.say([["Harbour", "Bram's storm matches go into Wren's pocket, counted twice."]]);
        }
        api.refreshObjective();
      });
    }

    function readBoard() {
      if (!state.readBoard) {
        state.readBoard = true;
        api.say([
          ["Wren", "Tide table, harbour dues, and the signal card, painted big so nobody can claim they didn't see it."],
          ["Harbour", "BELL SIGNAL — CHANNEL OPEN, STEER FOR THE BELL: THREE SLOW, ONE QUICK. Any other ringing tells the ferry to hold off."],
          ["Wren", "Three slow, one quick. And last month's regatta poster is still pinned here, dry as a biscuit under the eave."],
        ], api.refreshObjective);
      } else if (!state.paperTaken) {
        state.paperTaken = true;
        Inventory.give(state, "poster");
        api.say([
          ["Wren", "Sorry, regatta. The lantern needs you more than the board does."],
          ["Harbour", "Wren takes the dry harbour poster. It crackles, bone dry."],
        ]);
      } else {
        api.say([["Wren", "Three slow, one quick. Painted big. No excuses, Wren."]]);
      }
    }

    function useLantern() {
      if (state.lanternLit) {
        api.say([["Wren", "Burning steady and bright. The channel has its eye back."]]);
      } else if (!state.lanternOiled) {
        api.say([["Wren", "The channel lantern. Glass clean, reservoir empty, wick damp from last night's rain. It needs oil before anything."]]);
      } else if (!state.wickDry) {
        api.say([["Wren", "Oil's in. Now the damp wick: dry paper wrapped round it, Bram said, burns slow and even."]]);
      } else if (!state.hasMatches) {
        api.say([["Wren", "Oil in, wick wrapped dry. All it wants now is a flame — and Bram keeps the matches."]]);
      } else {
        api.say([["Wren", "Everything's ready. Select Bram's matches from my pockets and use them here."]]);
      }
    }

    function useBell() {
      if (!state.ropeAttached) {
        api.say([
          ["Wren", "The great bell, and below it a snapped rope with frayed ends, swaying over the doorway."],
          ["Wren", "No rope, no ringing. The spare's in Bram's crate, if the lid ever forgives me."],
        ]);
      } else if (!state.lanternLit) {
        api.say([["Wren", "Rope's tied and ready — but ringing the Moth in with the lantern dark would steer her straight at the pier piles. Lantern first."]]);
      } else {
        api.talk("ring_bell", () => {
          if (state.ringChoice === "right") {
            api.startEnding();
          } else {
            state.wrongRings += 1;
            HarbourAudio.bellToll(true);
            setTimeout(() => HarbourAudio.ferryHorn(), 900);
            api.say([
              ["Harbour", "The bell speaks — and out in the fog, the Moth answers with a short, confused horn. She is holding off."],
              ["Wren", "Wrong signal. She heard 'stay away' in that. The notice board, Wren. Read it properly this time."],
            ]);
          }
        });
      }
    }

    function interact(spot) {
      switch (spot.id) {
        case "bram": talkToBram(); break;
        case "board": readBoard(); break;
        case "lantern": useLantern(); break;
        case "bell": useBell(); break;
        case "crate":
          if (!state.crateOpen) {
            api.say([["Wren", "Bram's store crate. The lid has swollen into its frame like it pays rent. Fingernails won't do it — something flat and stiff, under the lip."]]);
          } else {
            api.say([["Wren", "Empty now but for the smell of tar and lamp oil. Bram stores everything like the tide owes him money."]]);
          }
          break;
        case "gauge":
          if (!state.rulerTaken) {
            if (!state.metBram) {
              api.say([["Wren", "The tide gauge reads two metres and falling. Bram's iron ruler is stuck in the mud at its foot — his, so I'll ask him before I borrow it."]]);
            } else {
              state.rulerTaken = true;
              Inventory.give(state, "ruler");
              api.say([
                ["Wren", "Flat, stiff, and rude. Bram said use it, so — borrowed, with permission, for prying."],
                ["Harbour", "Wren takes the iron tide ruler. The pool keeps showing her the sky."],
              ]);
            }
          } else {
            api.say([["Wren", again("gauge")
              ? "Two metres and falling. The pool has a moon in it now. Low water keeps its own counsel."
              : "The tide pool holds a piece of sky and one unimpressed crab."]]);
          }
          break;
        case "boat":
          api.say([["Wren", again("boat")
            ? "Pipit. Bram rows her out to the Moth when the tide's in and tells her the news. She keeps his secrets and most of his sandwiches."
            : "Bram's little boat, turned over for the winter. Somebody — Bram — has painted her name on the hull in his best handwriting."]]);
          break;
        case "gull":
          HarbourAudio.gullCry();
          api.say([["Wren", again("gull")
            ? "Still judging. Fair enough. I did joke about the quiet evening — or nearly did."
            : "The gull looks at me the way Bram looks at weather he doesn't trust. We understand each other."]]);
          break;
        case "ferry":
          api.say([
            ["Wren", "The Moth, heeled over on the mud, windows dark. Nine passengers and a cargo of eels, Bram said."],
            ["Wren", state.lanternLit
              ? "She can see the lantern now. All she needs is the bell to steer by."
              : "When the fog shuts the channel she'll need the lantern to see the pier and the bell to steer by. Both. Tonight."],
          ]);
          break;
        default:
          api.say([["Wren", "Nothing to do there but look at the evening."]]);
      }
    }

    // Using a pocket item on a hotspot: the chain, plus honest refusals
    // that point back at the clue instead of a flat "that doesn't work".
    function useItemOn(itemId, spot) {
      const done = (lines) => { Inventory.clearSelection(state); api.say(lines, api.refreshObjective); };
      if (itemId === "ruler" && spot.id === "crate" && !state.crateOpen) {
        state.crateOpen = true;
        HarbourAudio.creak();
        Inventory.give(state, "rope");
        Inventory.give(state, "oil");
        done([
          ["Harbour", "The iron ruler slides under the swollen lip. The lid gives with a sound like a sigh."],
          ["Wren", "Spare bell rope, and the lantern oil, labelled in Bram's hand. Both exactly where he said."],
        ]);
        return;
      }
      if (itemId === "rope" && spot.id === "bell" && !state.ropeAttached) {
        state.ropeAttached = true;
        Inventory.take(state, "rope");
        done([
          ["Harbour", "Up the tower steps, over the beam, and down through the doorway: Wren ties the spare rope with the knot Bram taught her twice."],
          ["Wren", "There. The bell has a voice again — it just needs the lantern lit before I use it."],
        ]);
        return;
      }
      if (itemId === "oil" && spot.id === "lantern" && !state.lanternOiled) {
        state.lanternOiled = true;
        Inventory.take(state, "oil");
        done([["Wren", "Oil in, reservoir full. Now that damp wick — dry paper, wrapped round it. The regatta poster, if the board can spare it."]]);
        return;
      }
      if (itemId === "poster" && spot.id === "lantern") {
        if (!state.lanternOiled) {
          done([["Wren", "Wrap the wick now and the oil would soak the paper through. Oil first, then the dry poster."]]);
        } else if (!state.wickDry) {
          state.wickDry = true;
          Inventory.take(state, "poster");
          done([["Wren", "Poster wrapped round the wick, neat as a bandage. Dry paper, slow burn. Now I need a flame — Bram and his counted matches."]]);
        }
        return;
      }
      if (itemId === "matches" && spot.id === "lantern") {
        if (!state.lanternOiled || !state.wickDry) {
          done([["Wren", "Not yet. A match on an empty, damp lantern just makes expensive smoke. Oil and dry wick first."]]);
        } else if (!state.lanternLit) {
          state.lanternLit = true;
          state.fog = Math.max(state.fog, 0.55);
          HarbourAudio.matchStrike();
          done([
            ["Harbour", "The storm match flares. The poster catches, the wick takes the flame, and the channel lantern blooms gold over the flats."],
            ["Wren", "There she burns. Now the bell — rope tied, signal read. Bring her home, Wren."],
          ]);
        }
        return;
      }
      if (itemId === "matches" && spot.id === "bell") {
        done([["Wren", "Setting fire to the bell tower would certainly get the Moth's attention. Bram would have opinions. No."]]);
        return;
      }
      if (itemId === "ruler" && spot.id === "lantern") {
        done([["Wren", "Prying the lantern open would spill what little dignity it has left. It wants oil, not violence."]]);
        return;
      }
      const itemName = Inventory.ITEMS[itemId].name;
      done([["Wren", `The ${itemName} and the ${spot.label}. I can picture Bram's face. No — think about what each thing is for.`]]);
    }

    return { hotspots, interact, useItemOn, objective };
  }

  return { create };
})();
