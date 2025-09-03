class Participant {
	constructor({
		firstname, lastname, year, 
		knsbnr, rating, rated, submitted_rating, 
		tournament, club, gender, 
		email, phonenr,  
		remarks, 
		marked = false}) {
		this.firstname = firstname;
		this.lastname = lastname;
		this.year = year;
		this.knsbnr = knsbnr || '';
		this.rating = rating || 0;
		this.rated = rated || false;
		this.submitted_rating = submitted_rating || '';
		this.club = club || '';
		this.gender = gender || 'Man';
		this.email = email || '';
		this.phonenr = phonenr || '';
		this.tournament = tournament || 'Grand-Prix';
		this.remarks = remarks || '';

		this.warningmsg = "";

		this._sanitize();
	}

	get marked() {
		return this.warningmsg.length > 0;
	}

	_sanitize() {
		// We clear all warnings, since they only pertain to the construction of the participant.
		// If the data is fixed, the warning should disappear. Also avoids the stacking of warnings. 
		this.warningmsg = "";

		this.firstname = this._sanitizeName(this.firstname);
		this.lastname = this._sanitizeName(this.lastname);
		this.year = this._sanitizeYear(this.year);
	}

	_sanitizeName(name) {
		/* Do some very crude capitalisation, which does not take into account dutch capitalization rules.*/
		if (typeof name !== 'string') {
	        throw new TypeError('Expected "name" to be a string.')
	    }
	    name = name.trim();
	    return name.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ');
	}

	_sanitizeYear(gebdatum) {
		/**
		 * The input gebdatum could be a number of things. From the form, it is most likely a string,
		 * which could contain the entire date of birth (in any format), or only the year of birth,
		 * or it could have been sanitized before already. We take all into account, and return either:
		 * - an integer representing the year, at most 21 years ago, or;
		 * - 0 (otherwise).
		 */
		const parseWithDateLibrary = new Date(gebdatum).getFullYear();
		if (!isNaN(parseWithDateLibrary) && parseWithDateLibrary > 1970 && parseWithDateLibrary < CURRENT_YEAR) {
			gebdatum = parseWithDateLibrary;
		}

		// Apparently didn't work, possibly due to the lack of separators. 
		// We'll just take the last two characters and hope that gives something sensible.
		if (typeof gebdatum == 'string' && gebdatum.length >= 2) {
	        const lastTwoDigits = parseInt(gebdatum.trim().slice(-2), 10);
	        if (isNaN(lastTwoDigits)) {
	        	gebdatum = "Since this is not an integer, the next block will deal with not being able to parse";
	        } else {
	        	// We now find the most recent year of birth with the same last two digits.
	        	gebdatum = CURRENT_YEAR - ((CURRENT_YEAR - lastTwoDigits) % 100);
	        }
	    }
		if (!Number.isInteger(gebdatum)) { // Unable to parse
			this.warningmsg += "Could not parse date of birth.";
			return 0;
		}

		if (gebdatum < CURRENT_YEAR - 100 || gebdatum > CURRENT_YEAR) { // Invalid year of birth
			this.warningmsg += "Invalid date of birth.";
			return 0;
		}

		if (gebdatum < CURRENT_YEAR - 21) { // Participant is too old. Keep the date but throw a warning.
			this.warningmsg += "Too old.";
			console.warn(`[Participant] The participant ${this.name} seems to be born in ${gebdatum} and should therefore be too old to participate.`);
		}
		if (gebdatum >= CURRENT_YEAR - 4) { // Participant is too young. Keep the date but throw a warning.
			this.warningmsg += "Too young."
			console.warn(`[Participant] The participant ${this.name} seems to be born in ${gebdatum} and should therefore be too young to participate.`);
		}
		return gebdatum;
	}

	update(data) {
		const keys = Object.keys(this);
		for (const key of keys) {
			if (data[key] !== undefined) {
				this[key] = data[key];
			}
		}
		this._sanitize();
	}

	get name() {
		return `${this.firstname} ${this.lastname}`;
	}

	get ratingDisplay() {
		return this.rated ? this.rating.toString() : this.rating + '*';
	}
}