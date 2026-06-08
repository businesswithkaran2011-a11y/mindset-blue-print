import { NextRequest, NextResponse } from 'next/server';
import { jsPDF } from 'jspdf';
import { StudyNotes } from '@/lib/gemini';

export async function POST(req: NextRequest) {
  try {
    const data: StudyNotes = await req.json();

    if (!data || !data.title) {
      return NextResponse.json({ error: "Invalid data for PDF generation" }, { status: 400 });
    }

    const doc = new jsPDF({
      orientation: 'p',
      unit: 'mm',
      format: 'a4',
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 20;
    const contentWidth = pageWidth - margin * 2;
    let cursorY = 20;

    const COLORS = {
      primary: [99, 102, 241], // Indigo-600
      secondary: [79, 70, 229], // Custom indigo
      accent: [16, 185, 129], // Emerald
      textDark: [31, 41, 55],
      textGray: [75, 85, 99],
      border: [229, 231, 235]
    };

    const addText = (text: string, fontSize: number, style: 'normal' | 'bold' | 'italic' = 'normal', color: number[] = COLORS.textDark, indent: number = 0, lineSpacing: number = 1.2) => {
      doc.setFontSize(fontSize);
      doc.setFont('helvetica', style);
      doc.setTextColor(color[0], color[1], color[2]);
      
      const lines = doc.splitTextToSize(text, contentWidth - indent);
      
      if (cursorY + (lines.length * fontSize * lineSpacing * 0.35) > 275) {
        doc.addPage();
        drawHeader();
        cursorY = 35;
      }
      
      lines.forEach((line: string, i: number) => {
        doc.text(line, margin + indent, cursorY + (i * fontSize * lineSpacing * 0.35));
      });
      
      const addedHeight = (lines.length * fontSize * lineSpacing * 0.35) + 5;
      cursorY += addedHeight;
      return addedHeight;
    };

    const drawHeader = () => {
      doc.setDrawColor(COLORS.primary[0], COLORS.primary[1], COLORS.primary[2]);
      doc.setLineWidth(1);
      doc.line(margin, 25, pageWidth - margin, 25);
      doc.setFontSize(9);
      doc.setTextColor(150, 150, 150);
      doc.text('MINDSET BLUEPRINT AI PRO', margin, 20);
    };

    const drawFooter = () => {
      const pageCount = (doc as any).internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setDrawColor(COLORS.border[0], COLORS.border[1], COLORS.border[2]);
        doc.line(margin, 280, pageWidth - margin, 280);
        doc.setFontSize(9);
        doc.setTextColor(150, 150, 150);
        doc.text(`${data.title}`, margin, 287);
        doc.text(`Page ${i} of ${pageCount}`, pageWidth - margin, 287, { align: 'right' });
      }
    };

    const createSectionHeader = (title: string, iconUrl?: string) => {
      doc.setFillColor(243, 244, 246);
      doc.roundedRect(margin, cursorY - 5, contentWidth, 12, 2, 2, 'F');
      doc.setFontSize(16);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(COLORS.primary[0], COLORS.primary[1], COLORS.primary[2]);
      doc.text(title.toUpperCase(), margin + 5, cursorY + 3);
      cursorY += 15;
    };

    // PAGE 1: COVER
    doc.setFillColor(20, 20, 20);
    doc.rect(0, 0, pageWidth, pageHeight, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(32);
    doc.setFont('helvetica', 'bold');
    const titleLinesArr = doc.splitTextToSize(data.title.toUpperCase(), contentWidth);
    doc.text(titleLinesArr, pageWidth / 2, 80, { align: 'center' });
    
    doc.setFontSize(18);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(129, 140, 248);
    doc.text(data.subtitle || '', pageWidth / 2, 110, { align: 'center' });

    doc.setFontSize(12);
    doc.setTextColor(150, 150, 150);
    const descLines = doc.splitTextToSize(data.shortDescription || '', contentWidth);
    doc.text(descLines, pageWidth / 2, 130, { align: 'center' });

    doc.setDrawColor(99, 102, 241);
    doc.setLineWidth(2);
    doc.line(pageWidth / 2 - 20, 150, pageWidth / 2 + 20, 150);

    doc.setFontSize(14);
    doc.setTextColor(255, 255, 255);
    doc.text(data.channelName || 'YouTube Video', pageWidth / 2, 170, { align: 'center' });
    doc.setFontSize(10);
    doc.setTextColor(150, 150, 150);
    doc.text(`Duration: ${data.duration || 'Unknown'} • ${new Date().toLocaleDateString()}`, pageWidth / 2, 180, { align: 'center' });

    // Logo area
    doc.setFillColor(99, 102, 241);
    doc.roundedRect(pageWidth / 2 - 10, 240, 20, 20, 4, 4, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(12);
    doc.text('MB', pageWidth / 2, 252, { align: 'center' });

    // PAGE 2: QUICK SUMMARY
    doc.addPage();
    drawHeader();
    cursorY = 40;
    createSectionHeader('Quick Summary');
    data.quickSummary?.forEach(point => addText(point, 11, 'normal', COLORS.textDark, 10));
    
    doc.setFillColor(245, 247, 255);
    doc.roundedRect(margin, cursorY, contentWidth, 30, 3, 3, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(COLORS.primary[0], COLORS.primary[1], COLORS.primary[2]);
    doc.text('MAIN TAKEAWAY', margin + 5, cursorY + 10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor( COLORS.textDark[0], COLORS.textDark[1], COLORS.textDark[2]);
    const mtL = doc.splitTextToSize(data.mainTakeaway || '', contentWidth - 10);
    doc.text(mtL, margin + 5, cursorY + 18);
    cursorY += 40;

    addText('In One Minute', 14, 'bold', COLORS.primary);
    addText(data.inOneMinute || '', 11, 'normal');

    // PAGE 3: MAIN CONCEPTS
    doc.addPage();
    drawHeader();
    cursorY = 40;
    createSectionHeader('Mastering Main Concepts');
    data.mainConcepts?.forEach((c) => {
      addText(c.term || '', 13, 'bold', COLORS.primary);
      addText(c.description || '', 11, 'italic', COLORS.textGray, 5);
      addText(c.details || '', 11, 'normal', COLORS.textDark, 5);
      cursorY += 5;
    });

    // PAGE 4: PROCESS
    doc.addPage();
    drawHeader();
    cursorY = 40;
    createSectionHeader('Step-By-Step Process');
    data.stepByStepProcess?.forEach((p, i) => {
      addText(`STEP ${i + 1}: ${p.step || ''}`, 13, 'bold', COLORS.primary);
      addText(`Action: ${p.action || ''}`, 11, 'normal', COLORS.textDark, 5);
      addText(`Value: ${p.whyItMatters || ''}`, 11, 'normal', COLORS.textGray, 5);
      doc.setTextColor(220, 38, 38);
      addText(`Avoid: ${p.commonMistakes || ''}`, 11, 'normal', [220, 38, 38], 5);
      cursorY += 5;
    });

    // PAGE 5: TOOLS
    doc.addPage();
    drawHeader();
    cursorY = 40;
    createSectionHeader('Recommended Tools & Resources');
    data.toolsAndResources?.forEach(t => {
      addText(t.name || '', 13, 'bold', COLORS.primary);
      addText(`${t.purpose || ''} - ${t.benefits || ''}`, 11, 'normal', COLORS.textDark, 5);
      addText(t.isBeginnerFriendly ? '✅ Beginner Friendly' : '⚠️ Advanced Tool', 10, 'bold', t.isBeginnerFriendly ? COLORS.accent : [245, 158, 11]);
      cursorY += 5;
    });

    // PAGE 6: INSIGHTS
    doc.addPage();
    drawHeader();
    cursorY = 40;
    createSectionHeader('Golden Insights');
    data.insights?.forEach(ins => {
      addText(ins.type || '', 11, 'bold', COLORS.accent);
      addText(ins.content || '', 11, 'normal', COLORS.textDark, 5);
      cursorY += 3;
    });
    cursorY += 10;
    doc.setFillColor(254, 252, 232);
    doc.setDrawColor(253, 224, 71);
    doc.roundedRect(margin, cursorY, contentWidth, 25, 2, 2, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(161, 98, 7);
    doc.text('MOST VALUABLE INSIGHT', margin + 5, cursorY + 10);
    doc.setFont('helvetica', 'normal');
    const mvi = doc.splitTextToSize(data.mostValuableInsight || '', contentWidth - 10);
    doc.text(mvi, margin + 5, cursorY + 18);
    cursorY += 40;

    // PAGE 7: EXAMPLES
    doc.addPage();
    drawHeader();
    cursorY = 40;
    createSectionHeader('Practical Examples & Cases');
    data.examples?.forEach(ex => {
      addText(ex.scenario || '', 13, 'bold');
      addText(ex.explanation || '', 11, 'normal', COLORS.textDark, 5);
      addText(`Use Case: ${ex.useCase || ''}`, 11, 'italic', COLORS.primary, 5);
      cursorY += 5;
    });

    // PAGE 8: ACTION PLAN
    doc.addPage();
    drawHeader();
    cursorY = 40;
    createSectionHeader('Implementation Action Plan');
    
    addText('Phase 1: Beginner', 13, 'bold', COLORS.primary);
    data.actionPlan?.beginner?.forEach(t => addText(`• ${t}`, 11, 'normal', COLORS.textDark, 5));
    
    addText('Phase 2: Intermediate', 13, 'bold', COLORS.primary);
    data.actionPlan?.intermediate?.forEach(t => addText(`• ${t}`, 11, 'normal', COLORS.textDark, 5));
    
    addText('Phase 3: Advanced', 13, 'bold', COLORS.primary);
    data.actionPlan?.advanced?.forEach(t => addText(`• ${t}`, 11, 'normal', COLORS.textDark, 5));

    // PAGE 9: FAQ
    doc.addPage();
    drawHeader();
    cursorY = 40;
    createSectionHeader('Frequently Asked Questions');
    data.faqs?.forEach(f => {
      addText(`Q: ${f.question || ''}`, 12, 'bold', COLORS.primary);
      addText(`A: ${f.answer || ''}`, 11, 'normal', COLORS.textDark, 5);
      cursorY += 3;
    });

    // PAGE 10: RECAP
    doc.addPage();
    drawHeader();
    cursorY = 40;
    createSectionHeader('Final Recap & Learning');
    addText(data.finalSummary || '', 12, 'normal');
    
    addText('Top 10 Key Takeaways', 14, 'bold', COLORS.primary);
    data.top10Takeaways?.forEach((t, i) => addText(`${i + 1}. ${t}`, 10, 'normal', COLORS.textDark, 5));
    
    cursorY += 10;
    addText('Next Recommended Step', 14, 'bold', COLORS.accent);
    addText(data.nextLearningRecommendation || '', 11, 'italic');

    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Mindset → Shift → Take Action → Repeat', pageWidth / 2, 260, { align: 'center' });

    drawFooter();

    const pdfOutput = doc.output('arraybuffer');
    
    return new NextResponse(pdfOutput, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${data.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_notes.pdf"`,
      },
    });

  } catch (error: any) {
    console.error("PDF Generate Error:", error);
    return NextResponse.json({ error: "Failed to generate PDF" }, { status: 500 });
  }
}
