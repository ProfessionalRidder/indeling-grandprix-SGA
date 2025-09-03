if (app.lastUpdateRatingList !== `${CURRENT_MONTH+1}-${CURRENT_YEAR}`) {
	console.warn("The rating list seems to be outdated.");
}

app.ratingLookup = function(participantData) {
	/**
	 * This function tries to find the participant according to the given information. It checks by two criteria:
	 * 1. Same KNSB Number;
	 * 2. Same Name;
	 * where the first condition takes priority.
	 * It returns the (possibly updated) participantData.
	 * 
	 * Note: the KNSB number may be updated as well.
	 * TODO: In the feature, maybe the name could also be updated.
	 */
	const sameKNSBnr = member => member.Relatienummer === participantData.knsbnr;
	const sameName = member => member.Naam.toLowerCase() === `${participantData.lastname}, ${participantData.firstname}`.toLowerCase();

	const matches = app.ratingList.filter(member => sameKNSBnr(member) || sameName(member));
	const KNSB_member = matches.find(sameKNSBnr) || matches[0]; // If there are multiple options, find one with the same KNSBnr.
	if (!KNSB_member) return participantData; // We did not find a matching participant. Quit here.

	let KNSB_rating = KNSB_member.Rating;
	const rated = KNSB_rating !== "";
	KNSB_rating = rated ? parseInt(KNSB_rating, 10) : 0;

	let knsbnr = KNSB_member.Relatienummer;

	return {...participantData, rating: KNSB_rating, rated: rated, knsbnr: knsbnr};
}

class RatingLookup {
	static get rating_list() {
		return app.rating_list;
	}

	static findAndUpdateInfo(participant) {
		const sameKNSBnr = member => member.Relatienummer === participant.knsbnr.toString();
		const sameName = member => member.Naam.toLowerCase() === `${participant.lastname}, ${participant.firstname}`.toLowerCase();

		const matches = RatingLookup.rating_list.filter(member => sameKNSBnr(member) || sameName(member));
		const KNSB_member = matches.find(sameKNSBnr) || matches[0]; // If there are multiple options, find one with the same KNSBnr.
		if (!KNSB_member) return; // We did not find a matching participant. Quit here.

		let KNSB_rating = KNSB_member.Rating;
		const rated = KNSB_rating !== "";
		KNSB_rating = rated ? parseInt(KNSB_rating, 10) : 0;

		let knsbnr = KNSB_member.Relatienummer;
		// I could also update first and last name here, but this I find scary! Maybe throw a warning in this case? TODO.
		
		participant.update({rating: KNSB_rating, rated: rated, knsbnr: knsbnr});
	}
}