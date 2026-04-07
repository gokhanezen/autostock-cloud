import { useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { X, Download, Printer } from 'lucide-react';
import { AutoStockLogo } from './LogoPreview';

export default function QRModal({ vehicle, onClose }) {
  const qrRef = useRef();
  const url = `${window.location.origin}/listing/${vehicle.id}`;

  const handleDownload = () => {
    const svg = qrRef.current.querySelector('svg');
    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement('canvas');
    canvas.width = 400;
    canvas.height = 480;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 400, 480);

    const img = new Image();
    img.onload = () => {
      ctx.drawImage(img, 50, 40, 300, 300);
      ctx.fillStyle = '#111827';
      ctx.font = 'bold 18px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText(`${vehicle.brand} ${vehicle.model} ${vehicle.year}`, 200, 380);
      ctx.fillStyle = '#2563eb';
      ctx.font = 'bold 20px system-ui';
      ctx.fillText(`${Number(vehicle.price).toLocaleString('tr-TR')} ${vehicle.currency}`, 200, 410);
      ctx.fillStyle = '#9ca3af';
      ctx.font = '12px system-ui';
      ctx.fillText('AutoStock Cloud', 200, 460);

      const link = document.createElement('a');
      link.download = `qr-${vehicle.brand}-${vehicle.model}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    };
    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html><head><title>QR - ${vehicle.brand} ${vehicle.model}</title>
      <style>
        body { font-family: system-ui; text-align: center; padding: 40px; }
        h2 { color: #111827; margin: 20px 0 5px; }
        p { color: #6b7280; margin: 4px 0; }
        .price { color: #2563eb; font-size: 22px; font-weight: bold; margin: 10px 0; }
        .footer { color: #9ca3af; font-size: 11px; margin-top: 20px; }
      </style></head>
      <body>
        ${qrRef.current.innerHTML}
        <h2>${vehicle.brand} ${vehicle.model} ${vehicle.year}</h2>
        <p>${Number(vehicle.mileage).toLocaleString('tr-TR')} km${vehicle.fuel_type ? ` • ${vehicle.fuel_type}` : ''}</p>
        <p class="price">${Number(vehicle.price).toLocaleString('tr-TR')} ${vehicle.currency}</p>
        <p class="footer">AutoStock Cloud</p>
      </body></html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-semibold text-gray-900">QR Kod</h3>
          <button onClick={onClose}><X size={20} className="text-gray-400" /></button>
        </div>

        <div ref={qrRef} className="flex justify-center mb-4 p-4 bg-white border border-gray-100 rounded-xl">
          <QRCodeSVG value={url} size={220} level="H"
            imageSettings={{ src: '', height: 0, width: 0, excavate: false }} />
        </div>

        <div className="text-center mb-5">
          <p className="font-semibold text-gray-900">{vehicle.brand} {vehicle.model} {vehicle.year}</p>
          <p className="text-blue-600 font-bold">{Number(vehicle.price).toLocaleString('tr-TR')} {vehicle.currency}</p>
          <p className="text-xs text-gray-400 mt-1 break-all">{url}</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button onClick={handleDownload}
            className="flex items-center justify-center gap-2 bg-blue-600 text-white py-2.5 rounded-xl hover:bg-blue-700 text-sm font-medium">
            <Download size={16} /> İndir
          </button>
          <button onClick={handlePrint}
            className="flex items-center justify-center gap-2 border border-gray-300 text-gray-700 py-2.5 rounded-xl hover:bg-gray-50 text-sm font-medium">
            <Printer size={16} /> Yazdır
          </button>
        </div>
      </div>
    </div>
  );
}
