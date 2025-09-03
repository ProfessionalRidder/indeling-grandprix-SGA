app.Render = app.Render|| {};


(function() {
	// Immediately Invoked Function Expression: 
	// This doesn't place the variables defined in this file into global scope.

	// HELPER FUNCTIONS

	function DisplayRating(participant) {
		const star = participant.rated ? "" : "*";
		return `${participant.rating}${star}`
	}

	function ParticipantLabel(participant, index) {
		const warningPrefix = "WARNING: ";
		let warningmsg = participant.warningmsg || "";
		if (warningmsg.length) {
			warningmsg = warningPrefix + warningmsg;
		}

		const label = document.createElement('span');
		label.textContent = `${index + 1}. ${participant.tournament}: ${participant.name} (${DisplayRating(participant)}, ${participant.club}). ${warningmsg}${participant.remarks}`;

		return label;
	}

	function ParticipantEditButton(participant) {
		const onClick = function(e) {
			const editParticipantForm = app.UI.participantForm(participant);
			app.UI.overlay.open(editParticipantForm);
		}
		return app.UI.createButton('editBtn', '✏', onClick, {className: 'styledButton editBtn'});
	}

	function ParticipantDeleteButton(participant) {
		const onClick = function(e) {
			app.participantManager.removeParticipant(participant);
			app.renderPage();
		}
		return app.UI.createButton('deleteBtn', '❌', onClick, {className: 'styledButton deleteBtn'});
	}

	function ParticipantButtons(participant) {
		const btnDiv = document.createElement('div');
		btnDiv.className = 'participantButtons';

		const editBtn = ParticipantEditButton(participant);
		const delBtn = ParticipantDeleteButton(participant);
		btnDiv.append(editBtn, delBtn);

		return btnDiv;
	}

	function ParticipantElement(participant, index, isSelected, onClick) {
		const participantElement = document.createElement('div');
		participantElement.className = 'participant';

		if (participant.marked) {participantElement.classList.add('marked');}
		if (isSelected) {participantElement.classList.add('selected');}

		participantElement.onclick = onClick;

		const label = ParticipantLabel(participant, index);
		const buttons = ParticipantButtons(participant);
		participantElement.append(label, buttons);

		return participantElement;
	}

	// CLICK HANDLERS

	function handleClick(e, participantIndex) {
		const participantElement = e.currentTarget;
		if (app.selectedIndex === participantIndex) {
			app.selectedIndex = null;
			participantElement.classList.remove('selected'); // No need to rerender the page
		} else if (app.selectedIndex === null || app.selectedIndex === undefined) {
			app.selectedIndex = participantIndex;
			participantElement.classList.add('selected'); // No need to rerender the page
		} else {
			app.participantManager.swapParticipantsByIndices(app.selectedIndex, participantIndex);
			app.selectedIndex = null;
			app.renderPage();
		}
	}

	// EXPORT THE RENDER FUNCTION

	app.Render.participant = function(participant, index) {
		const participantIndex = app.participantManager.indexOfParticipant(participant);
		const isSelected = participantIndex === app.selectedIndex;
		
		return ParticipantElement(
			participant,
			index,
			isSelected,
			(e) => {
				e.stopPropagation();
				handleClick(e, participantIndex);
			})
	}

})();