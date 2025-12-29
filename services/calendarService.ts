import { jsPDF } from 'jspdf';
import { MONTH_NAMES } from '../constants';
import { CalendarMonth } from '../types';

// Helper to get days in a month for 2026
const getDaysInMonth = (monthIndex: number, year: number) => {
  return new Date(year, monthIndex + 1, 0).getDate();
};

const getStartDayOfMonth = (monthIndex: number, year: number) => {
  return new Date(year, monthIndex, 1).getDay();
};

export const generateCalendarPage = async (
  monthIndex: number,
  imageUrl: string | null
): Promise<string> => {
  const canvas = document.createElement('canvas');
  // High resolution for printing
  const width = 2480; 
  const height = 3508; 
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (!ctx) throw new Error('Could not get canvas context');

  // Background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);

  const padding = 120;
  const imageAreaHeight = height * 0.52; // Image takes roughly half the page for better balance
  const borderRadius = 80;

  // Render Image Area
  if (imageUrl) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
      img.src = imageUrl;
    });

    const drawWidth = width - (padding * 2);
    const drawHeight = imageAreaHeight - padding;
    
    // Calculate aspect fill
    const scale = Math.max(drawWidth / img.width, drawHeight / img.height);
    const x = (width / 2) - (img.width / 2) * scale;
    const y = (drawHeight / 2 + padding) - (img.height / 2) * scale;
    
    ctx.save();
    // Create rounded clipping path
    ctx.beginPath();
    ctx.roundRect(padding, padding, drawWidth, drawHeight, borderRadius);
    ctx.clip();
    ctx.drawImage(img, x, y, img.width * scale, img.height * scale);
    ctx.restore();
    
    // Subtle inner border for the image
    ctx.strokeStyle = 'rgba(0,0,0,0.05)';
    ctx.lineWidth = 4;
    ctx.stroke();
  } else {
    // Elegant placeholder
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.roundRect(padding, padding, width - (padding * 2), imageAreaHeight - padding, borderRadius);
    ctx.fill();
    
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '500 italic 60px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Your AI Art will appear here', width / 2, (imageAreaHeight + padding) / 2);
  }

  // --- Calendar Typography & Grid ---
  const gridTop = imageAreaHeight + 80;
  
  // Month Title
  ctx.textAlign = 'left';
  ctx.fillStyle = '#0f172a';
  ctx.font = '900 160px Inter, sans-serif';
  ctx.fillText(MONTH_NAMES[monthIndex].toUpperCase(), padding, gridTop + 140);
  
  // Year Accent
  ctx.fillStyle = '#6366f1';
  ctx.font = '800 160px Inter, sans-serif';
  const monthWidth = ctx.measureText(MONTH_NAMES[monthIndex].toUpperCase()).width;
  ctx.fillText('2026', padding + monthWidth + 40, gridTop + 140);

  // Divider Line
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(padding, gridTop + 220);
  ctx.lineTo(width - padding, gridTop + 220);
  ctx.stroke();

  const days = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  const colWidth = (width - padding * 2) / 7;
  const startY = gridTop + 340;
  
  // Day Labels
  ctx.font = 'bold 44px Inter, sans-serif';
  days.forEach((day, i) => {
    // Red for weekends in header
    if (i === 0 || i === 6) {
      ctx.fillStyle = '#ef4444';
    } else {
      ctx.fillStyle = '#94a3b8';
    }
    ctx.textAlign = 'center';
    ctx.fillText(day, padding + i * colWidth + colWidth / 2, startY);
  });

  const year = 2026;
  const totalDays = getDaysInMonth(monthIndex, year);
  const startDay = getStartDayOfMonth(monthIndex, year);
  
  let currentDay = 1;
  const rowHeight = (height - startY - 250) / 6;
  let dateY = startY + 160;

  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 7; col++) {
      if (row === 0 && col < startDay) continue;
      if (currentDay > totalDays) break;

      // Draw Day Number
      ctx.textAlign = 'center';
      
      // Highlight weekends in red
      if (col === 0 || col === 6) {
        ctx.fillStyle = '#ef4444';
        ctx.font = '800 80px Inter, sans-serif';
      } else {
        ctx.fillStyle = '#334155';
        ctx.font = '600 80px Inter, sans-serif';
      }

      ctx.fillText(currentDay.toString(), padding + col * colWidth + colWidth / 2, dateY);
      
      // Subtle dot for the current row's baseline
      // ctx.fillStyle = '#f1f5f9';
      // ctx.fillRect(padding + col * colWidth + 20, dateY + 20, colWidth - 40, 4);

      currentDay++;
    }
    dateY += rowHeight;
  }

  // Branding Footer
  ctx.fillStyle = '#94a3b8';
  ctx.font = '400 32px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Created with GenCalendar AI', width / 2, height - 80);

  return canvas.toDataURL('image/jpeg', 0.95);
};

export const generatePDF = async (months: CalendarMonth[]) => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = 210;
  const pageHeight = 297;

  for (let i = 0; i < months.length; i++) {
    const month = months[i];
    if (i > 0) doc.addPage();
    
    // Show a small loader hint or similar if possible, but PDF generation is mostly sync in terms of thread blocking
    const pageDataUrl = await generateCalendarPage(month.index, month.generatedImageUrl);
    doc.addImage(pageDataUrl, 'JPEG', 0, 0, pageWidth, pageHeight, undefined, 'FAST');
  }

  doc.save(`My-GenCalendar-2026.pdf`);
};
