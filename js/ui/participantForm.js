(function(){

	function CreateLabel(labelText) {
		const label = document.createElement('span');
		label.textContent = `${labelText}:`;
		return label;
	}

	function CreateInput(id, value, args={}) {
		const input = document.createElement('input');
		input.id = id;
		input.value = value;
		
		// Pass in extra parameters through the args keyword.
		for (const [k, v] of Object.entries(args)) { input[k] = v; }

		return input;
	}

	function CreateField(inputType, labelText, id, value, args = {}) {
		const label = CreateLabel(labelText);
		const input = CreateInput(`${id}Input`, value, args);
		input.type = inputType;

		const field = document.createElement('label');
		field.replaceChildren(label, input);
		return field;
	}

	function CreateCheckBox(labelText, id, checked, args = {}) {
		return CreateField('checkbox', labelText, id, undefined, {checked: checked, ...args});
	}

	function CreateDropdownField(labelText, id, options, selected) {
		const label = CreateLabel(labelText);

		options = options.includes(selected) ? options : [selected, ...options];

		const input = document.createElement('select');
		input.id = `${id}Input`;
		for (const option of options) {
			const optionElt = document.createElement('option');
			optionElt.value = option;
			optionElt.innerHTML = option;
			optionElt.selected = option === selected;
			input.appendChild(optionElt);
		}

		const dropdownField = document.createElement('label');
		dropdownField.replaceChildren(label, input);
		return dropdownField;
	}

	function CreateTextarea(labelText, id, value, args = {}) {
		const label = CreateLabel(labelText);
		
		const input = document.createElement('textarea');
		input.id = `${id}Input`;
		input.textContent = value;

		const field = document.createElement('label');
		field.replaceChildren(label, input);
		return field;
	}

	// Field-specific helper functions

	function YearDropdownField(participantYear) {
		const reasonableAges = [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];
		const reasonableYears = reasonableAges.map(age => CURRENT_YEAR - age);
		return CreateDropdownField('Year of Birth', 'year', reasonableYears, participantYear);
	}

	function RatingAndRatedFields(rating, rated) {
		// Separate function because these two fields should be on one line.

		const ratingField = CreateField('number', 'Rating', 'rating', rating);
		const ratedField = CreateCheckBox('Rated', 'rated', rated);

		// Move all children of the ratedField one-by-one to the ratingField and return it.
		while (ratedField.firstChild) {
			ratingField.appendChild(ratedField.firstChild)
		}
		ratingField.className = 'inline-label';
		return ratingField
	}

	function TournamentDropdownField(tournament) {
		return CreateDropdownField('Tournament', 'tournament', ['Grand-Prix', 'Super-GP'], tournament);
	}

	function ClubDropdownField(club) {
		const possibleClubs = ['GEEN', 'Almere', 'Amsterdam West', 'Boven-IJ', 'Caissa', 'Chaturanga', 'De Amstel', 
        	'De Volewijckers', 'EsPion', 'MSK', 'Oosten-Toren', 'VAS', 'WSC', 'Zukertort', 'ander'];
		return CreateDropdownField('Club', 'club', possibleClubs, club);
	}

	// Handle the clicking of a button

	function updateFunction(participant) {
		return function(e) {
			let data = {
			    'firstname': document.getElementById('firstnameInput').value,
			    'lastname': document.getElementById('lastnameInput').value,
			    'year': document.getElementById('yearInput').value,
			    'gender': document.getElementById('genderInput').value,
			    'knsbnr': document.getElementById('knsbnrInput').value,
			    'rating': document.getElementById('ratingInput').value,
			    'rated': document.getElementById('ratedInput').checked,
			    'tournament': document.getElementById('tournamentInput').value,
			    'email': document.getElementById('emailInput').value,
			    'phonenr': document.getElementById('phonenrInput').value,
			    'club': document.getElementById('clubInput').value,
			    'remarks': document.getElementById('remarksInput').value,
			}
			app.participantManager.editParticipant(participant, data);
			app.UI.overlay.close();
			app.renderPage();
		}
	}

	// EXPORT the Participant Form

	app.UI.participantForm = function(participant) {
		assert(participant instanceof Participant);

		const title = document.createElement('h1');
		title.id = 'participantEditFormTitle';
		title.textContent = 'Participant Form';

		const FirstnameField = CreateField('text', 'First name', 'firstname', participant.firstname);
		const LastnameField = CreateField('text', 'Last name', 'lastname', participant.lastname);
		const YearField = YearDropdownField(participant.year);
		const GenderField = CreateDropdownField('Gender', 'gender', ['Man', 'Vrouw'], participant.gender);
		const KNSBNrField = CreateField('text', 'KNSB-nr.', 'knsbnr', participant.knsbnr, {pattern: '\\d+'});
		const RatingFields = RatingAndRatedFields(participant.rating, participant.rated);
		const TournamentField = TournamentDropdownField(participant.tournament);
		const ClubField = ClubDropdownField(participant.club);
		const PhoneNrField = CreateField('text', 'Phone-nr', 'phonenr', participant.phonenr, {disabled: true});
		const EmailField = CreateField('text', 'Email', 'email', participant.email, {disabled: true});
		const RemarksField = CreateTextarea('Remarks', 'remarks', participant.remarks);

		const confirmButton = app.UI.createButton('saveParticipantBtn', '💾 Save', updateFunction(participant));

		const form = document.createElement('div');
		form.id = 'editParticipantForm';
		form.className = 'form';
		form.replaceChildren(
			FirstnameField, 
			LastnameField, 
			YearField, 
			GenderField, 
			KNSBNrField, 
			RatingFields, 
			TournamentField, 
			ClubField, 
			PhoneNrField, 
			EmailField, 
			RemarksField, 
			confirmButton);

		return [title, form];
	}

})();