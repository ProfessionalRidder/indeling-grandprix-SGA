app.UI = app.UI || {};

app.UI.createButton = function(id, text, onClick, args={}) {
	const btn = document.createElement('button');
	btn.id = id;
	btn.className = 'styledButton';
	btn.textContent = text;
	btn.addEventListener('click', (e) => {
		e.stopPropagation();
		onClick(e);
	});

	// We update all optional arguments
	const keys = Object.keys(args);
	for (let key of keys) {
		btn[key] = args[key];
	}

	return btn;
}