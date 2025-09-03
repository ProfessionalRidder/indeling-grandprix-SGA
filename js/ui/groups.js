// The three CSS classes for determining the colours of the groups.
app.colorClasses = ['colorA', 'colorB', 'colorC'];

(function() {

	function groupHeader(label) {
		const header = document.createElement('div');
		header.className = 'group-header';
		header.textContent = label;
		return header;
	}

	function groupSubtitle(group) {
		const subtitle = document.createElement('div');
		subtitle.className = 'group-subtitle';
		subtitle.textContent = `Rating difference: ${group.ratingDiff()}. Rated: ${group.amountRated()}`;
		return subtitle;
	}

	function addParticipantBtn(group) {
		function onClick() {
			/**
			 * This function should probably call the OVERLAY and reuse some functions from the
			 * editParticipantForm stuff...
			 */
			const name = prompt("Wat is de voornaam van de deelnemer?")
			const newParticipant = new Participant({
				firstname: name,
				lastname: "",
				year: 0,
				club: "VAS",
			})

			// The following choice ensures that the pairings of the other participants aren't affected.
			const insertAt = group.size % 2 ? group.size : 0; 
			const fixGroupSizes = false;
			app.groupCoordinator.addParticipantToGroup(newParticipant, group.index, insertAt, fixGroupSizes);
			app.renderPage();
		}

		return app.UI.createButton('addParticipantBtn', '+', onClick);
	}

	function previewPairingsBtn(group) {
		return app.UI.createButton('previewBtn', 'Preview', () => {
			const label = group.label;
			const schedule = app.generateBergerSchedule(group.participants); // TODO: This is bad since the PAIRING OFFICER should be responsible. Now it's not easy to change the pairing algorithm, for example.
			const overlayContents = app.Render.previewTournamentSchedule(label, schedule);
			app.UI.overlay.open(overlayContents);
		});
	}

	app.Render.group = function(group) {
		const groupElement = document.createElement('div');
		const colorClass = app.colorClasses[group.segment % app.colorClasses.length];
		groupElement.className = `group ${colorClass}`;

		const participantElements = group.participants.map((participant, index) => app.Render.participant(participant, index));	
		groupElement.append(
			groupHeader(group.label), 
			groupSubtitle(group), 
			addParticipantBtn(group), 
			previewPairingsBtn(group), 
			...participantElements
		);
		groupElement.onclick = (e) => {
			e.stopPropagation();
			if (app.selectedIndex === null) return;
			app.groupCoordinator.moveParticipantToGroup(app.selectedIndex, group);
			app.selectedIndex = null;
			app.renderPage();
		}
		return groupElement;
	}

	app.Render.groups = function(groupCoordinator) {
		const groupAllocator = groupCoordinator.groupAllocator;
		const groups = groupCoordinator.groups;

		if (groups === undefined || groups.length === 0) {
			const noData = document.createElement('div');
			noData.id = 'noData';
			noData.textContent = 'No data loaded';
			return noData;
		}

		const breakpointElements = groups.map((_, index) => {
			const isActive = groupAllocator.hasBreakpointBefore(index);
			const size = groupAllocator.maxGroupSize(index);
			return app.Render.breakpoint(index, isActive, size);
		});

		let groupElements;
		if (groups.length > 0) {
			groupElements = groups.map(app.Render.group);
		} else {
			const noData = document.createElement('div');
			noData.id = 'noData';
			noData.textContent = 'No data loaded';
			groupElements = [noData];
		}

		const groupsContainer = document.createElement('div')
		groupsContainer.id = 'groupsContainer';

		const zippedElements = zip(breakpointElements, groupElements);
		groupsContainer.replaceChildren(...zippedElements);
		
		return groupsContainer;
	}

})();


app.OLDRENDER = {...app.Render,
	groups: function(groups) {
		const groupsContainer = document.createElement('div')
		groupsContainer.id = 'groupsContainer';

		const breakpointElements = groups.map((group, index) => {
			const isActive = app.groupAllocator.hasBreakpointBefore(index);
			const size = app.groupAllocator.maxGroupSize(index);
			return app.Render.breakpoint(index, isActive, size);
		});

		let groupElements;
		if (groups.length > 0) {
			groupElements = groups.map(app.Render.group);
		} else {
			const noData = document.createElement('div');
			noData.id = 'noData';
			noData.textContent = 'No data loaded';
			groupElements = [noData];
		}

		const zippedElements = zip(breakpointElements, groupElements);
		groupsContainer.replaceChildren(...zippedElements);
		
		return groupsContainer;
	},

	group: function(group) {
		
		// This is wáááy too long. Refactor.
		const addParticipantBtn = app.UI.createButton('addParticipantBtn', '+', () => {
			const participantName = prompt("What is the name of the participant?");
		    if (participantName) {
		      const newParticipant = ParticipantLoader.fromSGAJSON({'voornaam': participantName, 
		                                                            'achternaam': '',
		                                                            'gebdatum': '',
		                                                            'schaakclub': 'NVT',
		                                                            'geslacht': 'Man',
		                                                            'email': '',
		                                                            'telefoonnummer': '',
		                                                            'rating': '',
		                                                            'knsbnr': '',
		                                                            'toernooi': 'Grand-Prix',
		                                                            'opmerkingen': ''
		                                                          });
		      const insertAt = group.size % 2 ? group.size : 0; // This choice ensures that the pairings of the other participants aren't affected.
		      app.groupCoordinator.addParticipantToGroup(newParticipant, group.index, insertAt);
		  	}
		});

		const previewBtn = app.UI.createButton('previewBtn', 'Preview', () => {
			const label = group.label;
			const schedule = app.generateBergerSchedule(group.participants); // TODO: This is bad since the PAIRING OFFICER should be responsible. Now it's not easy to change the pairing algorithm, for example.
			const overlayContents = app.Render.previewTournamentSchedule(label, schedule);
			app.UI.overlay.open(overlayContents);
		});

		const participantElements = group.participants.map((participant, index) => app.Render.participant(participant, index));

		const groupElement = document.createElement('div');
		const colorClass = app.colorClasses[group.segment % app.colorClasses.length];
		groupElement.className = `group ${colorClass}`;
		groupElement.append(header, subtitle, addParticipantBtn, previewBtn, ...participantElements);
		groupElement.onclick = (e) => {
			e.stopPropagation();
			if (app.selectedIndex === null) return;
			app.groupCoordinator.moveParticipantToGroup(app.selectedIndex, group);
			app.selectedIndex = null;
			app.renderPage();
		}
		return groupElement;
	},

	previewTournamentSchedule(label, schedule) {
		const title = document.createElement('h2');
		title.textContent = `Tournament schedule ${label}`;

		const rounds = schedule.map((round, i) => app.Render.previewRound(round, i));

		return [title, ...rounds];		
	},

	previewRound: function(round, i) {
		const roundTitle = document.createElement('h3');
		roundTitle.textContent = `Round ${i + 1}`;
		
		const matches = round.map(app.Render.previewMatch);
		
		const matchContainer = document.createElement('ul');
		matchContainer.replaceChildren(...matches);

		const roundContainer = document.createElement('div');
		roundContainer.replaceChildren(roundTitle, matchContainer);

		return roundContainer;
	},

	previewMatch: function(match) {
		const matchEl = document.createElement('li');
		matchEl.textContent = `${match[0].name} - ${match[1].name}`
		return matchEl;
	},
}