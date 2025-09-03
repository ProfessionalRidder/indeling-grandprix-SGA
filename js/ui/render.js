(function () {

	/**
	 * The following functions are all needed for the 'main page'
	 */

	app.Render.summarySection = function(groups) {
		/**
		 * The 'summary' section contains some useful global information about the current pairing, 
		 * which is currently: 
		 * - the number of participants;
		 * - the number of groups;
		 * although more could be added in the future.
		 */
		const participantCount = groups.reduce((sum, group) => sum + group.size, 0);
		const groupCount = groups.length;
		const element = document.createElement('span');
		element.textContent = `There are ${participantCount} participants and ${groupCount} groups.`;

		const summaryEl = document.createElement('div');
		summaryEl.id = 'summary';
		summaryEl.replaceChildren(element);
		return summaryEl;
	}

	/**
	 * The following is used for app.Render.controlSection,
	 * which is the banner of buttons at the top
	 */

	function saveBtn() {
		function onClick(e) {app.saveToLocalStorage(
			app.saveManager,
			app.participantManager,
			app.groupAllocator,
			app.selectedIndex
		)}
		return app.UI.createButton('saveBtn','Save', onClick);
	}

	function undoBtn() {
		function onClick(e) {
			app.participantManager.undoRemoveLastParticipant();
			app.renderPage();
		}
		return app.UI.createButton(
			'undoBtn', 
			'Undo verwijderen (Ctrl+Z)', 
			onClick, 
			{disabled: app.participantManager.countRemovedParticipants === 0}
		);
	}

	function sortBtn() {
		function onClick(e) {
			app.participantManager.sort();
			app.shuffledParticipants = false;
			app.renderPage();
		}
		return app.UI.createButton('sortBtn', 'Sort all participants', onClick);
	}

	function shuffleGroupsBtn() {
		function onClick(e) {
			app.groupCoordinator.shuffleGroups();
			app.shuffledParticipants = true;
			app.renderPage();
		}
		return app.UI.createButton('shuffleGroupsBtn', 'Shuffle each group', onClick);
	}

	function sortGroupsBtn() {
		function onClick(e) {
			app.groupCoordinator.sortGroupsByRating();
			app.shuffledParticipants = false;
			app.renderPage();
		}
		return app.UI.createButton('sortGroupsBtn', 'Sort each group (rating)', onClick);
	}

	const exportInWelkeGroepZitIkBtn = () => app.UI.createButton(
		'exportInWelkeGroepZitIkBtn', 
		'In Welke Groep Zit Ik? (PDF)', 
		(e) => {
			if (!app.shuffledParticipants) {
				app.shuffledParticipants = true;
				return alert("Did you forget to shuffle the groups before creating the pairing?\nPress the export button again to continue.");
			}
			app.Export.InWelkeGroepZitIk(app.groupCoordinator);
		});

	const exportPairingBtn = () => app.UI.createButton(
		'exportPairingBtn', 
		'Export Pairing (PDF)', 
		(e) => {
			if (!app.shuffledParticipants) {
				app.shuffledParticipants = true;
				return alert("Did you forget to shuffle the groups before creating the pairing?\nPress the export button again to continue.");
			}
			app.Export.allPairingsPDF(app.groupCoordinator);
		});

	app.Render.controlSection = function() {
		const buttonsContainer = document.createElement('div');
		buttonsContainer.className = 'button-container';
		buttonsContainer.replaceChildren(
			saveBtn(), 
			undoBtn(), 
			sortBtn(), 
			shuffleGroupsBtn(), 
			sortGroupsBtn(), 
			exportInWelkeGroepZitIkBtn(), 
			exportPairingBtn(),
		);
		return buttonsContainer;
	}

	/**
	 * Exporting: app.Render.page and app.renderPage,
	 */

	app.Render.page = function() {
		const main = document.getElementById('main');
		main.innerHTML = '';

		if (!app.sessionActive) {
			const contents = app.Render.emptyPage();
			main.replaceChildren(...contents);
			return;
		}

		// From here on we can assume that the session is active, i.e. that there exists
		// app.groupCoordinator, app.groupAllocator and app.participantManager.
		const groupCoordinator = app.groupCoordinator;
		groupCoordinator._regenerateGroups(); // For safety, just to be sure.
		const groups = groupCoordinator.groups;

		// We autosave before rendering
		app.saveToLocalStorage(
			app.autoSaveManager,
			app.participantManager,
			app.groupAllocator,
			app.selectedIndex
		);

		main.replaceChildren(
			app.Render.controlSection(),
			app.Render.summarySection(groups),
			app.Render.groups(groupCoordinator)
		);
		return;
	}

	app.renderPage = () => app.Render.page();
})();