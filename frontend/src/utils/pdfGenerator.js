import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const formatDate = (dateString) => {
    if (!dateString) return '';
    const options = { day: 'numeric', month: 'long', year: 'numeric' };
    return new Date(dateString).toLocaleDateString('fr-FR', options);
};

export const exportFormationPDF = (formation) => {
    if (!formation) return;

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.width;

    // Header
    doc.setFontSize(22);
    doc.setTextColor(0, 88, 161); // #0058a1
    doc.text("Rapport Détails de Formation", pageWidth / 2, 20, { align: 'center' });
    
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Généré le : ${new Date().toLocaleDateString('fr-FR')}`, pageWidth - 20, 28, { align: 'right' });

    // Formation Information Section
    doc.setFontSize(16);
    doc.setTextColor(0, 0, 0);
    doc.text("1. Informations Générales", 14, 40);
    
    autoTable(doc, {
        startY: 45,
        body: [
            ["Référence", `ID ${formation.id}`],
            ["Titre", formation.titre],
            ["Description", formation.description || "Aucune description"],
            ["Période", `${formatDate(formation.date_debut)} au ${formatDate(formation.date_fin)}`],
            ["Créateur", `${formation.responsable_cdc?.utilisateur?.prenom} ${formation.responsable_cdc?.utilisateur?.nom}`],
            ["Validateur", `${formation.responsable_formation?.utilisateur?.prenom} ${formation.responsable_formation?.utilisateur?.nom}`],
        ],
        theme: 'striped',
        styles: { fontSize: 10, cellPadding: 3 },
        columnStyles: { 0: { fontStyle: 'bold', width: 40 } }
    });

    // CDC Information Section
    doc.setFontSize(16);
    doc.text("2. Informations CDC", 14, doc.lastAutoTable.finalY + 15);
    
    autoTable(doc, {
        startY: doc.lastAutoTable.finalY + 20,
        body: [
            ["Nom du CDC", formation.responsable_cdc?.cdc?.nom],
            ["Ville", formation.responsable_cdc?.cdc?.ville],
            ["Domaine", formation.responsable_cdc?.cdc?.domaine],
        ],
        theme: 'grid',
        styles: { fontSize: 10, cellPadding: 3 },
        columnStyles: { 0: { fontStyle: 'bold', width: 40 } }
    });

    // Themes Section
    doc.setFontSize(16);
    doc.text("3. Détails des Thèmes", 14, doc.lastAutoTable.finalY + 15);
    
    let currentY = doc.lastAutoTable.finalY + 30;

    formation.themes?.forEach((theme, index) => {
        if (currentY > 240) {
            doc.addPage();
            currentY = 20;
        }

        doc.setFontSize(14);
        doc.setTextColor(0, 88, 161);
        doc.text(`${index + 1}. ${theme.titre}`, 14, currentY);
        currentY += 8;

        doc.setFontSize(10);
        doc.setTextColor(0, 0, 0);
        doc.text(`Période : ${formatDate(theme.date_debut)} au ${formatDate(theme.date_fin)}`, 14, currentY);
        currentY += 5;
        doc.text(`Lieu : ${theme.centre_formation?.nom} (${theme.centre_formation?.ville})`, 14, currentY);
        currentY += 5;
        doc.text(`Hébergement : ${theme.centre_hebergement?.nom} (${theme.centre_hebergement?.ville})`, 14, currentY);
        currentY += 10;

        // Animateurs Table
        doc.setFontSize(11);
        doc.setFont("helvetica", "bold");
        doc.text("Formateurs Animateurs", 14, currentY);
        
        autoTable(doc, {
            startY: currentY + 3,
            head: [['Matricule', 'Nom & Prénom', 'Email', 'Établissement', 'Ville', 'CDC']],
            body: theme.animations?.map(anim => [
                anim.formateur?.utilisateur?.matricule,
                `${anim.formateur?.utilisateur?.prenom} ${anim.formateur?.utilisateur?.nom}`,
                anim.formateur?.utilisateur?.email,
                anim.formateur?.etablissement?.nom || 'N/A',
                anim.formateur?.etablissement?.ville || 'N/A',
                anim.formateur?.etablissement?.cdc?.nom || 'N/A'
            ]) || [],
            styles: { fontSize: 8 },
            headStyles: { fillColor: [0, 88, 161] }
        });
        
        currentY = doc.lastAutoTable.finalY + 10;

        if (currentY > 240) {
            doc.addPage();
            currentY = 20;
        }

        // Participants Table
        doc.setFontSize(11);
        doc.setFont("helvetica", "bold");
        doc.text("Formateurs Participants", 14, currentY);
        
        autoTable(doc, {
            startY: currentY + 3,
            head: [['Matricule', 'Nom & Prénom', 'Email', 'Établissement', 'Ville', 'CDC']],
            body: theme.participations?.map(part => [
                part.formateur?.utilisateur?.matricule,
                `${part.formateur?.utilisateur?.prenom} ${part.formateur?.utilisateur?.nom}`,
                part.formateur?.utilisateur?.email,
                part.formateur?.etablissement?.nom || 'N/A',
                part.formateur?.etablissement?.ville || 'N/A',
                part.formateur?.etablissement?.cdc?.nom || 'N/A'
            ]) || [],
            styles: { fontSize: 8 },
            headStyles: { fillColor: [0, 135, 77] } // Secondary green
        });

        currentY = doc.lastAutoTable.finalY + 20;
    });

    doc.save(`Formation_${formation.id}_Details.pdf`);
};

export const exportAbsencesPDF = (absences, formation) => {
    if (!absences) return;

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.width;

    // Header
    doc.setFontSize(22);
    doc.setTextColor(0, 88, 161); // #0058a1
    doc.text("Liste des Absences", pageWidth / 2, 20, { align: 'center' });
    
    doc.setFontSize(14);
    doc.setTextColor(0, 0, 0);
    doc.text(`Formation : ${formation?.titre || 'N/A'}`, 14, 32);

    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Date du rapport : ${new Date().toLocaleDateString('fr-FR')}`, 14, 40);

    // Table
    autoTable(doc, {
        startY: 45,
        head: [['MATRICULE', 'NOM', 'PRÉNOM', 'THÈME', "DATE D'ABSENCE"]],
        body: absences.map(abs => [
            abs.formateur?.utilisateur?.matricule,
            abs.formateur?.utilisateur?.nom,
            abs.formateur?.utilisateur?.prenom,
            abs.theme?.titre,
            formatDate(abs.date)
        ]),
        styles: { fontSize: 9 },
        headStyles: { fillColor: [0, 88, 161] },
        alternateRowStyles: { fillColor: [248, 250, 252] }
    });

    doc.save(`Absences_${formation?.id || 'Formation'}.pdf`);
};
