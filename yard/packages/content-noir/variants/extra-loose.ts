// Extra loose (2026-12-06, BRIEF 5.11: "If I say, 'The game feels tight and I want you to make it loose,' and then I want
// you to additionally go and make it extra loose. And let me play both the loose and the extra loose ones").
//
// Loose a step further the same way, on purpose and visibly, all through numbers the game prints from its data (card
// faces, relics, enemies), so every card, relic and intent says what it does under this tuning too:
//   - each deck's power (its Demon Form) is uncommon, so it is offered before the boss, and grows faster;
//   - multi-hits hit more often, so Grit multiplies them (the owner's own winning line: "cards that hit multiple times,
//     plus strength gain"); the cash-ins pay more for each Grit, Bleeding, scry or status;
//   - Study is more generous: every starter's upgraded face does more;
//   - the relics that feed a system feed it more;
//   - the window's 3 is 2 where it is legwork's identity, and two Exhausts are opened where a turn still ends (Knuckle
//     Up's and Throw the Book at Him's upgrades);
//   - enemies are grown again so that Hard still asks for a built deck (below).
// The rules' numbers (the economy: heals, gold, Study's 2, the offers and their odds) stay as written, because the
// numbered rules state them; the rules' factors (Exposed, Shaken) stay for the same reason.
//
// Tune-extra-loose's notes (yard/notes/tune-extra-loose.notes.md) list every difference from loose in one table, with
// why and what was measured.

import type { NamedTuning } from "@yard/core";

export const EXTRA_LOOSE: NamedTuning = {
  name: "extra-loose",
  title: "Extra loose",
  about: "Loose a step further: the decks' powers offered before the boss and growing faster, multi-hits that multiply Grit, bigger cash-ins and upgrades, enemies grown again.",
  sets: {
    // The elite's take always offers a power first (the maintainer's ruling, 2026-12-07, teeth-check: on extra loose the
    // powers are uncommon, so a take of three rares never offered one, and extra loose fell level with loose on a power
    // played by the boss, 46% against 49%): the first card one of economy.powers, the other two rares as now.
    "cases.big_sals_back_office.onClose.0.grant.tier": "power",
    "cases.twelve_dollars_and_a_watch.onClose.0.grant.tier": "power",
    "cases.the_school_on_cable_street.onClose.0.grant.tier": "power",
    "cases.the_deacons_furnace.onClose.0.grant.tier": "power",
    "cases.pour_night.onClose.0.grant.tier": "power",
    "cases.bennys_envelope.onClose.0.grant.tier": "power",
    "cases.ashworths_mirrors.onClose.1.grant.tier": "power",
    "cases.the_athenaeum_choir.onClose.1.grant.tier": "power",
    "cases.every_death_in_harrow.onClose.1.grant.tier": "power",

    // Study's upgrades, more generous: every starter's upgraded face jumps (the base faces stay as written), so the
    // first Study, on day 2 to 4, is felt in the next case.
    "cards.jab.upgraded.effect.0.amount": 12,
    "cards.duck.upgraded.effect.0.amount": 10,
    "cards.rough_up.upgraded.effect.0.amount": 14,
    "cards.rough_up.upgraded.effect.1.stacks": 3,
    "cards.snoop.upgraded.effect.0.n": 5,
    "cards.snoop.upgraded.effect.1.n": 2,
    "cards.sweet_talk.upgraded.effect.0.stacks": 5,
    "cards.case_file.upgraded.effect.0.n": 3,
    "cards.gumshoe.upgraded.effect.0.amount": 8,
    "cards.gumshoe.upgraded.effect.1.amount": 7,

    // The bruiser: Grit, and the hits it multiplies.
    "cards.bad_temper.rarity": "uncommon",
    "cards.bad_temper.base.passives.triggers.0.effect.0.n": 3,
    "cards.bad_temper.upgraded.passives.triggers.0.effect.0.n": 4,
    "cards.spit_on_your_hands.base.effect.0.amount": 7,
    "cards.spit_on_your_hands.upgraded.effect.0.amount": 10,
    "cards.flurry.base.effect.0.times": 4,
    "cards.flurry.upgraded.effect.0.times": 4,
    "cards.sucker_punch.base.effect.1.times": 3,
    "cards.sucker_punch.upgraded.effect.1.times": 3,
    "cards.haymaker.base.effect.0.amount.per": 3,
    "cards.haymaker.upgraded.effect.0.amount.per": 5,
    "cards.knuckle_up.base.effect.0.n": 3,
    "cards.knuckle_up.upgraded.effect.0.n": 4,
    "cards.knuckle_up.upgraded.keywords": [],
    "cards.combination.base.effect.0.amount": 5,
    "cards.combination.upgraded.effect.0.amount": 6,
    "cards.iron_jaw.base.effect.0.amount.per": 3,
    "cards.iron_jaw.upgraded.effect.0.amount.per": 4,
    "cards.mean_drunk.base.passives.triggers.0.effect.0.n": 2,
    "cards.mean_drunk.upgraded.passives.triggers.0.effect.0.n": 2,
    "cards.low_blow.base.effect.0.amount": 6,
    "cards.low_blow.upgraded.effect.0.amount": 9,
    "cards.throw_him_out.base.effect.0.amount": 14,
    "cards.throw_him_out.base.effect.1.then.0.amount": 10,
    "cards.throw_him_out.upgraded.effect.0.amount": 18,
    "cards.throw_him_out.upgraded.effect.1.then.0.amount": 14,
    "cards.dutch_courage.base.effect.0.n.base": 2,
    "cards.dutch_courage.upgraded.effect.0.n.base": 3,

    // The grifter: Bleeding enough to be a plan, and statuses that pay.
    "cards.the_long_con.rarity": "uncommon",
    "cards.the_long_con.base.passives.triggers.0.effect.0.stacks": 4,
    "cards.the_long_con.upgraded.passives.triggers.0.effect.0.stacks": 4,
    "cards.cheap_shot.base.effect.0.amount": 6,
    "cards.cheap_shot.upgraded.effect.0.amount": 9,
    "cards.cheap_shot.base.effect.1.stacks": 3,
    "cards.cheap_shot.upgraded.effect.1.stacks": 4,
    "cards.mark.base.effect.0.stacks": 5,
    "cards.mark.upgraded.effect.0.stacks": 8,
    "cards.twist_the_knife.base.effect.0.stacks": 3,
    "cards.twist_the_knife.base.effect.1.amount.per": 3,
    "cards.twist_the_knife.upgraded.effect.0.stacks": 4,
    "cards.twist_the_knife.upgraded.effect.1.amount.per": 4,
    "cards.rub_salt_in.base.effect.0.stacks": 3,
    "cards.rub_salt_in.upgraded.effect.0.stacks": 3,
    "cards.every_angle.base.effect.0.amount.base": 5,
    "cards.every_angle.base.effect.0.amount.per": 5,
    "cards.every_angle.upgraded.effect.0.amount.base": 6,
    "cards.every_angle.upgraded.effect.0.amount.per": 6,
    "cards.mutual_friend.base.effect.0.stacks": 2,
    "cards.mutual_friend.base.effect.2.stacks": 2,
    "cards.mutual_friend.upgraded.effect.0.stacks": 3,
    "cards.mutual_friend.upgraded.effect.2.stacks": 3,
    "cards.get_under_his_skin.base.effect.0.stacks": 3,
    "cards.get_under_his_skin.upgraded.effect.0.stacks": 4,
    "cards.con_artist.base.passives.triggers.0.effect.0.amount": 5,
    "cards.con_artist.upgraded.passives.triggers.0.effect.0.amount": 5,

    // Legwork: a scry that pays in Grit and damage, and Block from the window.
    "cards.dead_to_rights.rarity": "uncommon",
    "cards.dead_to_rights.base.passives.triggers.0.effect.0.n": 2,
    "cards.dead_to_rights.upgraded.passives.triggers.0.effect.0.n": 2,
    "cards.paper_trail.base.effect.0.amount.per": 2,
    "cards.paper_trail.upgraded.effect.0.amount.per": 3,
    "cards.shoe_leather.base.effect.0.amount": 7,
    "cards.shoe_leather.upgraded.effect.0.amount": 9,
    "cards.dragnet.base.effect.0.amount": 5,
    "cards.dragnet.upgraded.effect.0.amount": 7,
    // The window's 3 is legwork's identity, not a cap for safety: at 2, one Snoop opens it, so the window pays sooner.
    "cards.eyes_open.base.effect.1.cond.atLeast": 2,
    "cards.eyes_open.upgraded.effect.1.cond.atLeast": 2,
    "cards.case_board.base.passives.statics.0.when.atLeast": 2,
    "cards.case_board.upgraded.passives.statics.0.when.atLeast": 2,
    "cards.telegraphed.base.effect.1.cond.atLeast": 2,
    "cards.telegraphed.upgraded.effect.1.cond.atLeast": 2,
    "relics.flashlight.passives.triggers.0.when.atLeast": 2,
    "cards.stakeout.base.effect.0.amount.base": 4,
    "cards.stakeout.base.effect.0.amount.per": 2,
    "cards.stakeout.upgraded.effect.0.amount.base": 5,
    "cards.stakeout.upgraded.effect.0.amount.per": 3,

    // The fixer: the pairs draw and hit more.
    "cards.on_the_payroll.rarity": "uncommon",
    "cards.on_the_payroll.base.cost": 1,
    "cards.on_the_payroll.upgraded.cost": 0,
    "cards.jimmy.base.effect.0.amount": 4,
    "cards.jimmy.upgraded.effect.0.amount": 5,
    "cards.double_cross.base.effect.0.amount": 8,
    "cards.double_cross.base.effect.1.then.0.amount": 8,
    "cards.double_cross.upgraded.effect.0.amount": 11,
    "cards.double_cross.upgraded.effect.1.then.0.amount": 11,
    "cards.inside_man.base.effect.0.amount": 7,
    "cards.inside_man.upgraded.effect.0.amount": 10,

    // The scholar: the case's progress and the burned cards become damage.
    "cards.airtight_case.rarity": "uncommon",
    "cards.airtight_case.base.passives.triggers.0.effect.0.amount.base": 3,
    "cards.airtight_case.base.passives.triggers.0.effect.0.amount.per": 3,
    "cards.airtight_case.upgraded.passives.triggers.0.effect.0.amount.base": 3,
    "cards.airtight_case.upgraded.passives.triggers.0.effect.0.amount.per": 3,
    "cards.method.base.passives.triggers.0.effect.0.n": 3,
    "cards.method.upgraded.passives.triggers.0.effect.0.n": 3,
    "cards.throw_the_book.base.effect.0.n": 4,
    "cards.throw_the_book.base.effect.1.amount": 6,
    "cards.throw_the_book.upgraded.effect.0.n": 4,
    "cards.throw_the_book.upgraded.effect.1.amount": 8,
    "cards.throw_the_book.upgraded.keywords": [],
    "cards.theory.base.effect.0.amount": 4,
    "cards.theory.upgraded.effect.0.amount": 5,
    "cards.closing_in.base.effect.0.amount.base": 5,
    "cards.closing_in.base.effect.0.amount.per": 5,
    "cards.closing_in.upgraded.effect.0.amount.base": 6,
    "cards.closing_in.upgraded.effect.0.amount.per": 6,
    "cards.burned_bridges.base.effect.0.amount.per": 4,
    "cards.burned_bridges.upgraded.effect.0.amount.per": 5,

    // Every deck: the multi-hits and the plain hits.
    "cards.needle_beer.base.effect.0.amount": 4,
    "cards.needle_beer.upgraded.effect.0.amount": 5,
    "cards.bar_brawl.base.effect.0.times": 3,
    "cards.bar_brawl.upgraded.effect.0.amount": 5,
    "cards.bar_brawl.upgraded.effect.0.times": 3,
    "cards.telegraphed.base.effect.0.amount": 5,
    "cards.telegraphed.base.effect.1.then.0.amount": 5,
    "cards.telegraphed.upgraded.effect.0.amount": 6,
    "cards.telegraphed.upgraded.effect.1.then.0.amount": 6,
    "cards.brass_tacks.base.effect.0.amount": 10,
    "cards.brass_tacks.upgraded.effect.0.amount": 13,

    // Enemies grown again for the bold build (BRIEF 5.10, 2026-12-06: "you need to both allow for bolder play and plan for
    // bolder play"): the elites about x1.45 and the Ragman 220 (loose 180), with teeth only a long fight brings (each
    // elite's Grit gain doubled, the Peacoat's 1 to 3, the Ragman's two Grit gains 2), their hits as loose's, so a deck that kills fast pays
    // little more and a deck that only outlasts them pays. Measured in the notes (v5).
    "enemies.big_sal.hp": 72,
    "enemies.big_sal.pattern.actions.2.effect.1.stacks": 4,
    "enemies.peacoat.hp": 70,
    "enemies.peacoat.pattern.actions.1.effect.1.stacks": 3,
    "enemies.professor.hp": 90,
    "enemies.professor.pattern.actions.1.effect.1.stacks": 4,
    "enemies.ragman.hp": 220,
    "enemies.ragman.pattern.actions.3.effect.1.stacks": 2,
    "enemies.ragman.pattern.actions.4.effect.1.stacks": 2,
    // teeth (2026-12-06, BRIEF 5.11: "additionally go and make it extra loose"): the loft's interest is 2 Grit a turn
    // after the same five-turn countdown (loose 1). Its decks kill him in 4.6 to 8 turns, so his growth, once it starts,
    // comes faster, one step beyond loose's. Measured in notes/teeth.notes.md.
    "cases.the_ledger_cage.scene.pattern.actions.5.effect.0.stacks": 2,
    "cases.sorkins_vault.scene.pattern.actions.5.effect.0.stacks": 2,
    "cases.the_roofs.scene.pattern.actions.5.effect.0.stacks": 2,

    // Relics that feed a system feed it more.
    "relics.brass_knuckles.passives.triggers.0.effect.0.n": 2,
    "relics.lead_pipe.passives.triggers.0.effect.0.n": 2,
    "relics.calling_card.passives.triggers.0.effect.0.stacks": 2,
    "relics.switchblade.passives.triggers.0.effect.0.amount": 3,
    "relics.field_glasses.passives.triggers.0.effect.0.amount": 3,
  },
};
