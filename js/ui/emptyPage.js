app.Render = app.Render || {};

(function() {

	function uploadJSONSection() {
		const fileInput = document.createElement('input');
		fileInput.type = 'file';
		fileInput.id = 'fileInput';
		fileInput.accept = '.json';
		fileInput.hidden = true;
		fileInput.addEventListener('change', e => {
			const file = e.target.files[0];
			if (file) app.initialiseFromSGAJSON(file);;
		});

		const fileInputLabel = document.createElement('label');
		fileInputLabel.setAttribute('for', 'fileInput');
		fileInputLabel.className = 'styledButton';
		fileInputLabel.textContent = 'New Tournament Import (JSON)';

		return [fileInput, fileInputLabel];
	}

	function loadFromLocalStorageSection() {
		const loadLocalStorageBtn = app.UI.createButton(
			'loadLocalStorageBtn', 
			'Resume from Manual Save', 
			() => {
				const load = app.loadFromLocalStorage(app.saveManager);
				app.initialise(
					load.participantManager,
					load.groupAllocator,
					load.selectedIndex
				)
				app.renderPage();
			},
			{disabled: !app.saveManager.exists()}
		);

		const loadAutomaticSaveBtn = app.UI.createButton(
			'autoSaveBtn', 
			'Resume from Autosave', 
			() => {
				const load = app.loadFromLocalStorage(app.autoSaveManager);
				app.initialise(
					load.participantManager,
					load.groupAllocator,
					load.selectedIndex
				)
				app.renderPage();
			},
			{disabled: !app.autoSaveManager.exists()}
		);

		return [loadLocalStorageBtn, loadAutomaticSaveBtn]
	}

	function uploadSection() {
		const loadDataSection = document.createElement('div');
		loadDataSection.className = 'loadBtns'
		loadDataSection.replaceChildren(...uploadJSONSection(), ...loadFromLocalStorageSection());
		return loadDataSection;
	}

	// Export the emptyPage function.

	app.Render.emptyPage = function() {
		const noData = document.createElement('div');
		noData.id = 'noData';
		noData.textContent = 'No data loaded';

		const contents = document.createElement('div');
		contents.className = 'groupsContainer';
		contents.appendChild(noData);

		return [uploadSection(), contents];
	}
})();