(function () {

	function ActiveBreakpoint(breakpointNum, groupSize) {
		const label = document.createElement('span');
		label.textContent = 'Enter the group size:';

		// const nextGroupIndex = breakpointNum;
		const sizeInput = document.createElement('input');
		sizeInput.type = 'number';
		sizeInput.min = 1;
		sizeInput.value = groupSize;
		sizeInput.className = 'breakpointSizeInput'
		sizeInput.name = 'ChangeGroupSize';
		sizeInput.title = 'Stel groepsgrootte in';
		sizeInput.onchange = () => {
			const newGroupSize = parseInt(sizeInput.value, 10)
			app.groupAllocator.updateBreakpoint(breakpointNum, newGroupSize);
			app.renderPage();
		}

		const breakpointElement = document.createElement('div');
		breakpointElement.className = 'breakpoint';
		breakpointElement.append(label, sizeInput);

		const removeBreakpointBtn = app.UI.createButton(
			`breakpointBtn${breakpointNum}`, 
			'✖ Remove breakpoint', 
			() => {
				app.groupAllocator.removeBreakpoint(breakpointNum);
				app.renderPage();
			},
			'styledButton breakpointBtn'
		);
		if (breakpointNum > 0) {
			breakpointElement.appendChild(removeBreakpointBtn);
		}

		return breakpointElement;
	}

	function InactiveBreakpoint(breakpointNum) {
		const addBreakpointBtn = app.UI.createButton(
			`breakpointBtn${breakpointNum}`, 
			'➕ Add breakpoint', 
			() => {
				app.groupAllocator.addBreakpoint(breakpointNum, 0);
				app.renderPage();
			}, 
			'styledButton breakpointBtn'
		);

		const addBreakpointElement = document.createElement('div');
		addBreakpointElement.appendChild(addBreakpointBtn);
		return addBreakpointElement;
	}

	// Export Render breakpoint function
	app.Render.breakpoint = function(breakpointNum, isActive, groupSize) {
		if (isActive) {
			return ActiveBreakpoint(breakpointNum, groupSize);
		} else {
			return InactiveBreakpoint(breakpointNum);
		}
	}

})();