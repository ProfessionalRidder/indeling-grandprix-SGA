app.Export = {
	allPairingsPDF: function (groupCoordinator) {
		const jsPDF = window.jspdf.jsPDF;
		const doc = new jsPDF();

		const groups = groupCoordinator.groups;
		groups.forEach((group, i) => {
			if (i > 0) {doc.addPage();}

			const participants = group.participants
			const schedule = app.generateBergerSchedule(participants);
			this.pairingsPDFPage(doc, group, schedule);
		});

		doc.save(`Indelingen.pdf`);
	},

	pairingsPDFPage: function(doc, group, schedule) {
		const groupLabel = group.label;
		const participants = group.participants;
		const names = participants.map(p => p.name);

		doc.setFontSize(24);
		doc.setFont('helvetica', 'bold');
		doc.text(`Indelingen ${groupLabel}`, 10, 20);

		doc.setFontSize(16);
		doc.setFont('helvetica', 'bold');
		doc.text(`Kruistabel`, 10, 30);

		const numbers = Array.from({length: names.length}, (_, i) => i+1);
		let head = [groupLabel, '', 'Naam', ...numbers, 'Totaal'];

		let body = participants.map((participant, rowIndex) => {
			const row = [rowIndex + 1, participant.gender === "Vrouw" ? "F" : " ", participant.name];

			names.forEach((nameCol, colIndex) => {
				if (rowIndex == colIndex) {
					row.push(''); // Zwarte cel.
				} else {
					row.push('');
					// Hier zou dan de uitslag moeten komen.
				}
			});
			row.push(' '); // Hier zou dan de totaalscore moeten staan.
			
			return row
		});

		doc.autoTable({
			startY: 35,
			margin: {left: 10},
			head: [head], // dubbele array voor juiste rendering
			body: body,
			styles: {
				halign: 'center',
				lineWidth: 0.1,
				lineColor: [200, 200, 200],
				fontSize: 10,
			},
			headStyles: {
				fillColor: [22, 160, 133],
				textColor: 255,
				fontStyle: 'bold',
			},
			alternateRowStyles: {
				fillColor: [245, 245, 245] // lichtgrijze afwisseling
			},
			didParseCell: function (data) {
				// Diagonaal zwart maken
				if (data.section === 'body' && data.row.index + 3 === data.column.index) {
					data.cell.styles.fillColor = [0, 0, 0];
					data.cell.styles.textColor = [255, 255, 255];
				}
			}
		});

		const afterPreviousTable = doc.autoTable.previous.finalY;
		doc.setFontSize(16);
		doc.setFont('helvetica', 'bold');
		doc.text("Wedstrijdschema", 10, afterPreviousTable + 10);

		const body_first_column = [];
		const body_second_column = [];
		schedule.forEach((matches, roundIndex) => {
				if (roundIndex + 1 <= 4) {
				matches.forEach((match, matchIndex) => {
					const rondeCel = matchIndex === 0 ? roundIndex + 1 : '';
					const row = [rondeCel, match[0].name, match[1].name, ''];
					body_first_column.push(row);
				});
			} else {
				matches.forEach((match, matchIndex) => {
					const rondeCel = matchIndex === 0 ? roundIndex + 1 : '';
					const row = [rondeCel, match[0].name, match[1].name, ''];
					body_second_column.push(row);
				});
			}
		});

		doc.setFontSize(11);
		doc.setFont('helvetica', 'normal');
		
		const pageWidth = doc.internal.pageSize.getWidth();
		const columnWidth = (pageWidth - 10 * 3) / 2; // ruimte voor 2 kolommen + marge tussen
		
		doc.autoTable({
			startY: afterPreviousTable + 15,
			margin: { left: 10 },
			tableWidth: columnWidth,
			head: [['R', 'Wit', 'Zwart', 'Uitslag']],
			body: body_first_column,
			styles: { halign: 'center' },
			columnStyles: {
				0: { cellWidth: 'auto', halign: 'right' }, // kolom Ronde smaller en rechts uitlijnen
				1: { cellWidth: 'auto', halign: 'left' },
				2: { cellWidth: 'auto', halign: 'left' },
			},
			theme: 'grid', // of 'striped' voor afwisseling
		});

		if (body_second_column.length > 0) {
			doc.autoTable({
				startY: afterPreviousTable + 15,
				margin: { left: 10 + 5 + columnWidth },
				tableWidth: columnWidth,
				head: [['R', 'Wit', 'Zwart', 'Uitslag']],
				body: body_second_column,
				styles: { halign: 'center' },
				columnStyles: {
					0: { cellWidth: 'auto', halign: 'right' }, // kolom Ronde smaller en rechts uitlijnen
					1: { cellWidth: 'auto', halign: 'left' },
					2: { cellWidth: 'auto', halign: 'left' },
				},
				theme: 'grid', // of 'striped' voor afwisseling
			});
		}
	},

	InWelkeGroepZitIk: function(groupCoordinator){
		const jsPDF = window.jspdf.jsPDF;
		const doc = new jsPDF();

		const body = groupCoordinator.groups
			.flatMap((group, groupIndex) => 
			    group.participants.map(participant => [participant.name,group.label] )
			).sort((a, b) => a[0].localeCompare(b[0]));

		doc.autoTable({
	      head: [['Naam', 'Groep']],
	      body: body,
	      margin: { top: 20 },
	      theme: 'striped',
	    });

	    doc.save('In welke groep zit ik.pdf');
	},
}