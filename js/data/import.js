app.initialise = function(participantManager, groupAllocator, selectedIndex) {
	assert(participantManager instanceof ParticipantManager);
	assert(groupAllocator instanceof GroupAllocator);
	if(selectedIndex !== null) assertNonNegativeInteger(selectedIndex);

	app.participantManager = participantManager;
	app.groupAllocator = groupAllocator;
	app.groupCoordinator = new GroupCoordinator(app.participantManager, app.groupAllocator);

	app.shuffledParticipants = false;
	app.selectedIndex = selectedIndex;

	app.sessionActive = true;

	app.renderPage();
}

// Importing from the JSON as provided by the SGA Website
app.SGA_KEYS_TO_APP_KEYS = {
	'voornaam': 'firstname',
	'achternaam': 'lastname',
	'gebdatum': 'year',
	'knsbnr': 'knsbnr',
	'rating': 'submitted_rating',
	'toernooi': 'tournament',
	'schaakclub': 'club',
	'geslacht': 'gender',
	'email': 'email',
	'telefoonnummer': 'phonenr',
	'opmerkingen': 'remarks',
}

app.convertRegistrationToParticipantData = function(registration) {
	const participantData = {
		...Object.fromEntries(
			Object.entries(registration)
				.filter( ([k,v]) => app.SGA_KEYS_TO_APP_KEYS[k]) // Only keep the keys which are mentioned above
				.map( ([k,v]) => [app.SGA_KEYS_TO_APP_KEYS[k], v])
		),
		rated: false,
		rating: 0,
	};
	return participantData;
}

app.initialiseFromSGAJSON = function(file) {
	const reader = new FileReader();
	reader.onload = (e) => {
		const registrations = JSON.parse(e.target.result);
		const participantData = registrations
			.map(app.convertRegistrationToParticipantData)
			.map(app.ratingLookup);

		const participants = participantData.map(participantData => new Participant(participantData));

		const participantManager = new ParticipantManager(participants);
		const DEFAULT_GROUP_SIZE = 4;
		const groupAllocator = new GroupAllocator(DEFAULT_GROUP_SIZE);
		const selectedIndex = null;

		app.initialise(participantManager, groupAllocator, selectedIndex);
	};
	reader.readAsText(file);
}

class ParticipantImporter {
	static fromSGAJSON({voornaam, achternaam, gebdatum, schaakclub, geslacht, email, telefoonnummer, rating, knsbnr, toernooi, opmerkingen}) {
		const participant = new Participant({
			firstname: voornaam,
			lastname: achternaam,
			year: gebdatum,
			submitted_rating: rating,
			club: schaakclub,
			gender: geslacht,
			email: email,
			phonenr: telefoonnummer,
			knsbnr: knsbnr,
			tournament: toernooi,
			remarks: opmerkingen,
			rating: 0,
			rated: false
		});
		RatingLookup.findAndUpdateInfo(participant);

		// let remarks = participant.remarks;
		// const KNSB_rating =  participant.rating;
		// const submitted_rating = participant.submitted_rating
		// if (submitted_rating && (isNaN(submitted_rating) || Math.abs(submitted_rating - KNSB_rating) > 50)) {
		// 	remarks = `Opgegeven rating: ${submitted_rating}. ` + remarks;
		// }
		// participant.update({remarks: remarks});

		return participant;
	}
}