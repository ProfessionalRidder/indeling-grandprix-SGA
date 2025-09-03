app.BYE_TXT = 'Bye';

app.BYE = new Participant({
  firstname: app.BYE_TXT,
  lastname: "",
  remarks: "Only to be used by the organisation, in case of groups with an odd number of participants."
})

app.generateBergerSchedule = function(participants) {
  /**
   * Generates Berger Tables for the purposes of pairing participants within the Round Robin System,
   * where every participant plays exactly once against every other participant.
   * The approved Berger Tables can be found in the FIDE Handbook, see (...TODO).
   * The algorithm that we use is explained at https://www.milvang.no/spp/berger/BergerExplained.pdf
   */
  // Make a copy of the participants
  participants = [...participants];
  if (participants.length % 2 !== 0) {
    participants.push(app.BYE);
  }

  const n = participants.length;
  const rounds = n - 1;
  const half = n / 2;
  const lastPlayer = participants[n - 1];

  const pairings = [];

  // Generate the first round separately.
  const firstRound = [];
  for (let i = 0 ; i < half ; i++) {
    firstRound.push( [participants[i], participants[n-i-1]] );
  }
  pairings.push(firstRound);

  // Continue from round two
  for (let round = 1 ; round < rounds ; round++) {
    let matches = [];
    
    let participantsList = pairings[round-1].flat() // Keep the ordering of the previous round
    const lastPlayerIndex = participantsList.indexOf(lastPlayer);
    // Remove the player with last pairing number from this list -- they get a special treatment.
    participantsList.splice(lastPlayerIndex, 1);

    // Create pairing for this special player
    if (round % 2 && lastPlayer !== app.BYE) { // Odd (!) rounds
      matches.push( [lastPlayer, participantsList.pop()] );
    } else { // Even (!) rounds, or bye player.
      matches.push( [participantsList.pop(), lastPlayer] );
    }

    // Now the remainder of the players. Just take the pairs, in reverse order.
    // Essentially we already did a shift by this last player shenanigans.
    while (participantsList.length > 0 ) {
      let blackPlayer = participantsList.pop();
      let whitePlayer = participantsList.pop();
      matches.push( [whitePlayer, blackPlayer] );
    }
    pairings.push(matches);

  }
  return pairings;
}