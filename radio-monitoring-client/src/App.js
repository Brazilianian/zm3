import React, { useState, useEffect, useCallback } from 'react';
import { Database, PlusCircle, Edit, Trash2, X, ChevronDown, ChevronRight, FileText, FileSpreadsheet } from 'lucide-react';
import * as XLSX from 'xlsx';
import { Document, Packer, Paragraph, Table, TableCell, TableRow, WidthType, TextRun } from 'docx';
import { saveAs } from 'file-saver';


// --- Configuration ---
const API_BASE_URL = 'http://localhost:8000'; // IMPORTANT: Change this to your Node.js API's URL

// --- Main App Component ---
export default function App() {
    const [receivers, setReceivers] = useState([]);
    const [lobs, setLobs] = useState([]);
    const [selectedReceiver, setSelectedReceiver] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [editingReceiver, setEditingReceiver] = useState(null);
    const [editingLob, setEditingLob] = useState(null);

    // --- Data Fetching ---
    const fetchReceivers = useCallback(async () => {
        try {
            setError(null);
            setLoading(true);
            const response = await fetch(`${API_BASE_URL}/api/receivers`);
            if (!response.ok) throw new Error('Network response was not ok');
            const data = await response.json();
            setReceivers(data);
        } catch (error) {
            setError(`Failed to fetch receivers: ${error.message}`);
            console.error(error);
        } finally {
            setLoading(false);
        }
    }, []);

    const fetchLobs = useCallback(async (receiverId) => {
        if (!receiverId) {
            setLobs([]);
            return;
        }
        try {
            const response = await fetch(`${API_BASE_URL}/api/lobs/receiver/${receiverId}`);
            if (!response.ok) throw new Error('Network response was not ok');
            const data = await response.json();
            setLobs(data);
        } catch (error) {
            setError(`Failed to fetch LOBs for receiver ${receiverId}: ${error.message}`);
            console.error(error);
        }
    }, []);

    useEffect(() => {
        fetchReceivers();
    }, [fetchReceivers]);

    useEffect(() => {
        if (selectedReceiver) {
            fetchLobs(selectedReceiver.id);
        } else {
            setLobs([]);
        }
    }, [selectedReceiver, fetchLobs]);

    // --- CRUD Operations ---
    const handleSaveReceiver = async (receiver) => {
        const isNew = !receiver.id;
        const url = isNew ? `${API_BASE_URL}/api/receivers` : `${API_BASE_URL}/api/receivers/${receiver.id}`;
        const method = isNew ? 'POST' : 'PUT';

        try {
            const response = await fetch(url, {
                method: method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(receiver),
            });
            if (!response.ok) throw new Error('Failed to save receiver');
            setEditingReceiver(null);
            await fetchReceivers();
        } catch (error) {
            setError(`Error saving receiver: ${error.message}`);
        }
    };

    const handleDeleteReceiver = async (id) => {
        if (window.confirm('Are you sure you want to delete this receiver and all its LOBs?')) {
            try {
                const response = await fetch(`${API_BASE_URL}/api/receivers/${id}`, { method: 'DELETE' });
                if (!response.ok) throw new Error('Failed to delete receiver');
                if (selectedReceiver && selectedReceiver.id === id) {
                    setSelectedReceiver(null);
                }
                await fetchReceivers();
            } catch (error) {
                setError(`Error deleting receiver: ${error.message}`);
            }
        }
    };
    
    const handleSaveLob = async (lob) => {
        const isNew = !lob.id;
        const url = isNew ? `${API_BASE_URL}/api/lobs` : `${API_BASE_URL}/api/lobs/${lob.id}`;
        const method = isNew ? 'POST' : 'PUT';

        try {
            const response = await fetch(url, {
                method: method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...lob, receiverId: selectedReceiver.id }),
            });
            if (!response.ok) throw new Error('Failed to save LOB');
            setEditingLob(null);
            await fetchLobs(selectedReceiver.id);
        } catch (error) {
            setError(`Error saving LOB: ${error.message}`);
        }
    };

    const handleDeleteLob = async (id) => {
        if (window.confirm('Are you sure you want to delete this LOB?')) {
            try {
                const response = await fetch(`${API_BASE_URL}/api/lobs/${id}`, { method: 'DELETE' });
                if (!response.ok) throw new Error('Failed to delete LOB');
                await fetchLobs(selectedReceiver.id);
            } catch (error) {
                setError(`Error deleting LOB: ${error.message}`);
            }
        }
    };

    // --- Report Generation ---
    const handleExportExcel = () => {
        if (!selectedReceiver || lobs.length === 0) return;
        const reportData = lobs.map(l => ({
            'Frequency (MHz)': l.frequency,
            'DOA (°)': l.doa,
            'Timestamp': new Date(l.timestamp).toLocaleString()
        }));
        const worksheet = XLSX.utils.json_to_sheet(reportData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "LOBs Report");
        XLSX.writeFile(workbook, `LOBs_Report_${selectedReceiver.name.replace(/\s+/g, '_')}.xlsx`);
    };

    const handleExportWord = () => {
        if (!selectedReceiver || lobs.length === 0) return;

        const tableHeader = new TableRow({
            children: [
                new TableCell({ width: { size: 3000, type: WidthType.DXA }, children: [new Paragraph({ children: [new TextRun({ text: "Frequency (MHz)", bold: true })] })] }),
                new TableCell({ width: { size: 3000, type: WidthType.DXA }, children: [new Paragraph({ children: [new TextRun({ text: "DOA (°)", bold: true })] })] }),
                new TableCell({ width: { size: 3500, type: WidthType.DXA }, children: [new Paragraph({ children: [new TextRun({ text: "Timestamp", bold: true })] })] }),
            ],
        });

        const tableRows = lobs.map(l => new TableRow({
            children: [
                new TableCell({ children: [new Paragraph(l.frequency.toString())] }),
                new TableCell({ children: [new Paragraph(l.doa.toString())] }),
                new TableCell({ children: [new Paragraph(new Date(l.timestamp).toLocaleString())] }),
            ],
        }));

        const table = new Table({
            rows: [tableHeader, ...tableRows],
            width: { size: 9500, type: WidthType.DXA },
        });

        const doc = new Document({
            sections: [{
                children: [
                    new Paragraph({ children: [new TextRun({ text: `LOBs Report for ${selectedReceiver.name}`, bold: true, size: 32 })] }),
                    new Paragraph({ text: `Generated on: ${new Date().toLocaleString()}` }),
                    new Paragraph(" "), // Spacer
                    table,
                ],
            }],
        });

        Packer.toBlob(doc).then(blob => {
            saveAs(blob, `LOBs_Report_${selectedReceiver.name.replace(/\s+/g, '_')}.docx`);
        });
    };
    
    const handleSelectReceiver = (receiver) => {
        if (selectedReceiver && selectedReceiver.id === receiver.id) {
            setSelectedReceiver(null); // Toggle off if already selected
        } else {
            setSelectedReceiver(receiver);
        }
    };

    return (
        <div className="bg-gray-900 text-gray-100 min-h-screen font-sans">
            <div className="container mx-auto p-4 md:p-8">
                <Header />
                {error && <ErrorMessage message={error} clearError={() => setError(null)} />}
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
                    {/* Receivers Panel */}
                    <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-2xl font-bold text-cyan-400">Receivers</h2>
                            <button
                                onClick={() => setEditingReceiver({ name: '', latitude: '', longitude: '' })}
                                className="flex items-center bg-cyan-500 hover:bg-cyan-600 text-white font-bold py-2 px-4 rounded-lg transition duration-300"
                            >
                                <PlusCircle className="mr-2 h-5 w-5" /> Add Receiver
                            </button>
                        </div>
                        {loading ? <p>Loading receivers...</p> : (
                            <ReceiverList
                                receivers={receivers}
                                selectedReceiver={selectedReceiver}
                                onSelect={handleSelectReceiver}
                                onEdit={setEditingReceiver}
                                onDelete={handleDeleteReceiver}
                            />
                        )}
                    </div>

                    {/* LOBs Panel */}
                    <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
                        <div className="flex justify-between items-center mb-4 flex-wrap gap-4">
                            <h2 className="text-2xl font-bold text-teal-400">
                                {selectedReceiver ? `LOBs for ${selectedReceiver.name}` : 'Select a Receiver to View LOBs'}
                            </h2>
                            {selectedReceiver && (
                                <button
                                    onClick={() => setEditingLob({ frequency: '', doa: '' })}
                                    className="flex items-center bg-teal-500 hover:bg-teal-600 text-white font-bold py-2 px-4 rounded-lg transition duration-300"
                                >
                                    <PlusCircle className="mr-2 h-5 w-5" /> Add LOB
                                </button>
                            )}
                        </div>
                        {selectedReceiver ? (
                            <>
                                <LobList
                                    lobs={lobs}
                                    onEdit={setEditingLob}
                                    onDelete={handleDeleteLob}
                                />
                                <ReportExporter 
                                    onExportExcel={handleExportExcel} 
                                    onExportWord={handleExportWord}
                                    disabled={lobs.length === 0}
                                />
                            </>
                        ) : <div className="text-gray-400 text-center py-10">No receiver selected.</div>}
                    </div>
                </div>

                {/* Modals */}
                {editingReceiver && (
                    <Modal title={editingReceiver.id ? 'Edit Receiver' : 'Add Receiver'} onClose={() => setEditingReceiver(null)}>
                        <ReceiverForm receiver={editingReceiver} onSave={handleSaveReceiver} onCancel={() => setEditingReceiver(null)} />
                    </Modal>
                )}
                {editingLob && selectedReceiver && (
                     <Modal title={editingLob.id ? 'Edit LOB' : 'Add LOB'} onClose={() => setEditingLob(null)}>
                        <LobForm lob={editingLob} onSave={handleSaveLob} onCancel={() => setEditingLob(null)} />
                    </Modal>
                )}
            </div>
        </div>
    );
}

// --- Sub-components ---

const Header = () => (
    <header className="text-center mb-6">
        <div className="flex items-center justify-center text-4xl md:text-5xl font-bold text-white">
            <Database className="w-10 h-10 md:w-12 md:h-12 mr-4 text-cyan-400" />
            <h1>Radio Monitoring DB</h1>
        </div>
        <p className="text-gray-400 mt-2">A client-server application for managing receivers and Lines of Bearing (LOBs).</p>
    </header>
);

const ErrorMessage = ({ message, clearError }) => (
    <div className="bg-red-900 border border-red-600 text-red-200 px-4 py-3 rounded-lg relative my-4" role="alert">
        <strong className="font-bold">Error: </strong>
        <span className="block sm:inline">{message}</span>
        <button onClick={clearError} className="absolute top-0 bottom-0 right-0 px-4 py-3">
            <X className="h-6 w-6 text-red-300" />
        </button>
    </div>
);

const ReceiverList = ({ receivers, selectedReceiver, onSelect, onEdit, onDelete }) => (
    <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-2">
        {receivers.length > 0 ? receivers.map(r => (
            <div key={r.id} className={`p-3 rounded-lg cursor-pointer transition duration-300 ${selectedReceiver?.id === r.id ? 'bg-cyan-900' : 'bg-gray-700 hover:bg-gray-600'}`}>
                <div className="flex justify-between items-center" onClick={() => onSelect(r)}>
                    <div className="flex items-center">
                        {selectedReceiver?.id === r.id ? <ChevronDown className="w-5 h-5 mr-2" /> : <ChevronRight className="w-5 h-5 mr-2" />}
                        <span className="font-semibold">{r.name}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                        <span className="text-xs text-gray-400">Lat: {r.latitude}, Lon: {r.longitude}</span>
                        <button onClick={(e) => { e.stopPropagation(); onEdit(r); }} className="p-1 text-yellow-400 hover:text-yellow-300"><Edit className="w-4 h-4" /></button>
                        <button onClick={(e) => { e.stopPropagation(); onDelete(r.id); }} className="p-1 text-red-500 hover:text-red-400"><Trash2 className="w-4 h-4" /></button>
                    </div>
                </div>
            </div>
        )) : <p className="text-gray-400">No receivers found. Add one to get started.</p>}
    </div>
);

const LobList = ({ lobs, onEdit, onDelete }) => (
    <div className="space-y-2 max-h-[50vh] overflow-y-auto pr-2">
        {lobs.length > 0 ? lobs.map(l => (
            <div key={l.id} className="bg-gray-700 p-3 rounded-lg flex justify-between items-center">
                <div>
                    <p className="font-semibold">Frequency: <span className="text-teal-300">{l.frequency} MHz</span></p>
                    <p className="text-sm text-gray-300">DOA: <span className="text-teal-300">{l.doa}°</span></p>
                    <p className="text-xs text-gray-400">Timestamp: {new Date(l.timestamp).toLocaleString()}</p>
                </div>
                <div className="flex space-x-2">
                    <button onClick={() => onEdit(l)} className="p-1 text-yellow-400 hover:text-yellow-300"><Edit className="w-4 h-4" /></button>
                    <button onClick={() => onDelete(l.id)} className="p-1 text-red-500 hover:text-red-400"><Trash2 className="w-4 h-4" /></button>
                </div>
            </div>
        )) : <p className="text-gray-400">No LOBs found for this receiver.</p>}
    </div>
);

const ReportExporter = ({ onExportExcel, onExportWord, disabled }) => (
    <div className="mt-4 pt-4 border-t border-gray-700">
        <h3 className="text-lg font-semibold mb-2 text-gray-300">Export Reports</h3>
        <div className="flex gap-4">
            <button
                onClick={onExportExcel}
                disabled={disabled}
                className="flex-1 flex items-center justify-center bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg transition duration-300 disabled:bg-gray-600 disabled:cursor-not-allowed"
            >
                <FileSpreadsheet className="mr-2 h-5 w-5" /> Export to Excel
            </button>
            <button
                onClick={onExportWord}
                disabled={disabled}
                className="flex-1 flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition duration-300 disabled:bg-gray-600 disabled:cursor-not-allowed"
            >
                <FileText className="mr-2 h-5 w-5" /> Export to Word
            </button>
        </div>
    </div>
);


const Modal = ({ title, children, onClose }) => (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex justify-center items-center z-50">
        <div className="bg-gray-800 rounded-lg shadow-xl w-full max-w-md m-4">
            <div className="flex justify-between items-center p-4 border-b border-gray-700">
                <h3 className="text-xl font-bold">{title}</h3>
                <button onClick={onClose} className="text-gray-400 hover:text-white"><X className="w-6 h-6" /></button>
            </div>
            <div className="p-6">
                {children}
            </div>
        </div>
    </div>
);

const ReceiverForm = ({ receiver, onSave, onCancel }) => {
    const [formData, setFormData] = useState(receiver);
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };
    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <InputField label="Name" name="name" value={formData.name} onChange={handleChange} required />
            <InputField label="Latitude" name="latitude" type="number" step="0.00000001" value={formData.latitude} onChange={handleChange} required />
            <InputField label="Longitude" name="longitude" type="number" step="0.00000001" value={formData.longitude} onChange={handleChange} required />
            <div className="flex justify-end space-x-4 pt-4">
                <button type="button" onClick={onCancel} className="bg-gray-600 hover:bg-gray-500 text-white font-bold py-2 px-4 rounded-lg">Cancel</button>
                <button type="submit" className="bg-cyan-500 hover:bg-cyan-600 text-white font-bold py-2 px-4 rounded-lg">Save</button>
            </div>
        </form>
    );
};

const LobForm = ({ lob, onSave, onCancel }) => {
    const [formData, setFormData] = useState(lob);
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };
    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <InputField label="Frequency (MHz)" name="frequency" type="number" step="0.0001" value={formData.frequency} onChange={handleChange} required />
            <InputField label="Direction of Arrival (°)" name="doa" type="number" step="0.01" value={formData.doa} onChange={handleChange} required />
             <div className="flex justify-end space-x-4 pt-4">
                <button type="button" onClick={onCancel} className="bg-gray-600 hover:bg-gray-500 text-white font-bold py-2 px-4 rounded-lg">Cancel</button>
                <button type="submit" className="bg-teal-500 hover:bg-teal-600 text-white font-bold py-2 px-4 rounded-lg">Save</button>
            </div>
        </form>
    );
};

const InputField = ({ label, ...props }) => (
    <div>
        <label className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
        <input {...props} className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-cyan-500 focus:border-cyan-500" />
    </div>
);
