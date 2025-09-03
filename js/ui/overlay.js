app.UI = app.UI || {};

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.getElementById('overlay').style.display === 'flex') {
        app.UI.overlay.close();
    }
});

app.UI.overlay = {
    open: function(children) {
        if (!Array.isArray(children)) {
            throw TypeError("Expected children to be an array.")
        }
        const overlay = document.getElementById('overlay');
        const overlayBody = document.getElementById('overlay-body');
        overlayBody.replaceChildren(...children);
        overlay.style.display = 'flex';    
    },
    close: function() {
        document.getElementById('overlay').style.display = 'none';
        document.getElementById('overlay-body').replaceChildren([]);
    }
}

document.getElementById('overlay-close').onclick = app.UI.overlay.close;