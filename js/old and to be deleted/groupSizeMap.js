class GroupSizeMap {
	#breakpoints;
	#groupSizes;

	constructor(breakpoints = [], groupSizes = [null]) {
		// Some useful default constants.
		this.DEFAULT_GROUP_SIZE = 4;
		this.SUGGESTED_MAX_GROUP_SIZE = 8;
		this.SUGGESTED_GROUP_SIZE_INCREMENT = 2;

		if (!Array.isArray(groupSizes) || groupSizes.length === 0 || groupSizes[0] === null) {
			groupSizes = [this.DEFAULT_GROUP_SIZE];
		}
		if (!Array.isArray(breakpoints)) {
			throw new TypeError('Breakpoints must be stored in an array');
		}
		if (!Array.isArray(groupSizes)) {
			throw new TypeError('Group sizes must be stored in an array')
		}
		breakpoints.forEach(n => assertNonNegativeInteger(n));
		groupSizes.forEach(n => assertPositiveInteger(n));
		if (breakpoints.length + 1 !== groupSizes.length) {
			throw new RangeError(`Expected ${breakpoints.length + 1} groupSizes for ${breakpoints.length} breakpoints.`)
		}

		this.#breakpoints = [...breakpoints];
		this.#groupSizes = [...groupSizes];
	}


	get breakpoints() {
		return this.#breakpoints;
	}

	addBreakpoint(breakpointNum, groupSize=null) {
		assertNonNegativeInteger(breakpointNum, 'BreakpointNum');
		if (groupSize===null) {
			groupSize = this._suggestNewGroupSize();
		}
		assertNonNegativeInteger(groupSize, 'Group size');
		if (this.hasBreakpointAt(breakpointNum)) {
			throw RangeError(`Breakpoint ${breakpointNum} already exists`);
		}
		this.#breakpoints.push(breakpointNum)
		this.#breakpoints.sort((a,b) => a - b); // Sort in ascending order.
		const segmentIndex = this.#breakpoints.indexOf(breakpointNum);
		this.#groupSizes.splice(segmentIndex + 1, 0, groupSize);
	}

	_suggestNewGroupSize() {
		const lastGroupSize = this.groupSizes[this.groupSizes.length-1];
		return Math.min(lastGroupSize + this.SUGGESTED_GROUP_SIZE_INCREMENT, this.SUGGESTED_MAX_GROUP_SIZE);
	}

	removeBreakpoint(breakpointNum) {
		assertPositiveInteger(breakpointNum, 'BreakpointNum');
		if (!this.hasBreakpointAt(breakpointNum)) {
			throw RangeError(`There is no breakpoint numbered ${breakpointNum}`);
		}

		const segment = this.breakpoints.indexOf(breakpointNum) + 1;
		// Since groupSizes corresponds to segments *between* breakpoints, we adjust by +1.
		// Removing the breakpoint at segment-1 ensures correct alignment.
		this.#breakpoints.splice(segment-1, 1);
		this.#groupSizes.splice(segment, 1);
	}

	hasBreakpointAt(breakpointNum) {
		return breakpointNum === 0 || this.breakpoints.includes(breakpointNum);
	}

	get groupSizes() {
		return this.#groupSizes;
	}

	getGroupSize(groupIndex) {
		const segment = this.getSegment(groupIndex);
		return this.groupSizes[segment];
	}

	// Explain in a comment the difference between the following two methods.
	updateGroupSizes(groupIndex, groupSize) {
		assertPositiveInteger(groupSize);
		const segment = this.getSegment(groupIndex);
		this.#groupSizes[segment] = groupSize;
	}

	updateSingleGroupSize(groupIndex, groupSize) {
		assertNonNegativeInteger(groupIndex, 'GroupIndex');
		assertPositiveInteger(groupSize, 'GroupSize');
		const groupHasBreakBefore = groupIndex===0 || this.breakpoints.includes(groupIndex);
		const groupHasBreakAfter = this.breakpoints.includes(groupIndex + 1);
		// If there is no breakpoint afterwards, we need to include it, so as to not change the groups
		// that come later on.
		if (!groupHasBreakAfter) {
			const nextGroupSize = this.getGroupSize(groupIndex + 1);
			this.addBreakpoint(groupIndex+1, nextGroupSize);
		}
		// Then a breakpoint before needs to be added or updated, to account for the fact that the group size
		// has just increased by one.
		if (groupHasBreakBefore) {
			this.updateGroupSizes(groupIndex, groupSize)
		} else {
			this.addBreakpoint(groupIndex, groupSize);
		}
	}

	getSegment(groupIndex) {
		let segment = 0;
		while (segment < this.breakpoints.length && groupIndex >= this.breakpoints[segment]) {
			segment++;
		}
		return segment;
	}
}