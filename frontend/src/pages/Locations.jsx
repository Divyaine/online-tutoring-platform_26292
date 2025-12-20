import { useState, useEffect } from 'react';
import api from '../utils/api';
import Table from '../components/Table';
import './Page.css';

const Locations = () => {
    const [locations, setLocations] = useState([]);
    const [pagination, setPagination] = useState(null);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(0);
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [creating, setCreating] = useState(false);
    const [form, setForm] = useState({
        provinceCode: '',
        provinceName: '',
        districtCode: '',
        districtName: '',
        sectorCode: '',
        sectorName: '',
        cellCode: '',
        cellName: '',
        villageCode: '',
        villageName: ''
    });

    useEffect(() => {
        fetchLocations(currentPage);
    }, [currentPage]);

    const fetchLocations = async (page) => {
        try {
            setLoading(true);
            const response = await api.get(`/locations?page=${page}&size=10`);
            setLocations(response.data.content || []);
            setPagination({
                number: response.data.number || 0,
                totalPages: response.data.totalPages || 0,
                totalElements: response.data.totalElements || 0,
                size: response.data.size || 10
            });
        } catch (error) {
            console.error('Error fetching locations:', error);
        } finally {
            setLoading(false);
        }
    };

    const handlePageChange = (newPage) => {
        setCurrentPage(newPage);
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleCreateLocation = async (e) => {
        e.preventDefault();
        try {
            setCreating(true);
            await api.post('/locations', form);
            setShowCreateForm(false);
            setForm({
                provinceCode: '',
                provinceName: '',
                districtCode: '',
                districtName: '',
                sectorCode: '',
                sectorName: '',
                cellCode: '',
                cellName: '',
                villageCode: '',
                villageName: ''
            });
            fetchLocations(currentPage);
        } catch (error) {
            console.error('Error creating location:', error);
            alert('Failed to create location. Please check your input.');
        } finally {
            setCreating(false);
        }
    };

    const columns = [
        {
            key: 'id',
            label: 'ID',
            sortable: true
        },
        {
            key: 'provinceName',
            label: 'Province',
            sortable: true
        },
        {
            key: 'districtName',
            label: 'District',
            sortable: true
        },
        {
            key: 'sectorName',
            label: 'Sector',
            sortable: true
        },
        {
            key: 'cellName',
            label: 'Cell',
            sortable: true
        },
        {
            key: 'villageName',
            label: 'Village',
            sortable: true
        },
        {
            key: 'provinceCode',
            label: 'Province Code',
            sortable: true
        }
    ];

    if (loading && locations.length === 0) {
        return (
            <div className="page-loading">
                <div>Loading locations...</div>
            </div>
        );
    }

    return (
        <div className="page-container">
            <div className="page-header">
                <h1>Locations Management</h1>
                <button
                    className="primary-button"
                    onClick={() => setShowCreateForm((prev) => !prev)}
                >
                    {showCreateForm ? 'Cancel' : 'Add Location'}
                </button>
            </div>

            {showCreateForm && (
                <form className="inline-form" onSubmit={handleCreateLocation}>
                    <div className="inline-form-row">
                        <input
                            name="provinceCode"
                            value={form.provinceCode}
                            onChange={handleInputChange}
                            placeholder="Province Code"
                            required
                        />
                        <input
                            name="provinceName"
                            value={form.provinceName}
                            onChange={handleInputChange}
                            placeholder="Province Name"
                            required
                        />
                        <input
                            name="districtCode"
                            value={form.districtCode}
                            onChange={handleInputChange}
                            placeholder="District Code"
                            required
                        />
                    </div>
                    <div className="inline-form-row">
                        <input
                            name="districtName"
                            value={form.districtName}
                            onChange={handleInputChange}
                            placeholder="District Name"
                            required
                        />
                        <input
                            name="sectorCode"
                            value={form.sectorCode}
                            onChange={handleInputChange}
                            placeholder="Sector Code"
                            required
                        />
                        <input
                            name="sectorName"
                            value={form.sectorName}
                            onChange={handleInputChange}
                            placeholder="Sector Name"
                            required
                        />
                    </div>
                    <div className="inline-form-row">
                        <input
                            name="cellCode"
                            value={form.cellCode}
                            onChange={handleInputChange}
                            placeholder="Cell Code"
                            required
                        />
                        <input
                            name="cellName"
                            value={form.cellName}
                            onChange={handleInputChange}
                            placeholder="Cell Name"
                            required
                        />
                        <input
                            name="villageCode"
                            value={form.villageCode}
                            onChange={handleInputChange}
                            placeholder="Village Code"
                            required
                        />
                    </div>
                    <div className="inline-form-row">
                        <input
                            name="villageName"
                            value={form.villageName}
                            onChange={handleInputChange}
                            placeholder="Village Name"
                            required
                        />
                    </div>
                    <button
                        type="submit"
                        className="primary-button"
                        disabled={creating}
                    >
                        {creating ? 'Saving...' : 'Save Location'}
                    </button>
                </form>
            )}

            <Table
                data={locations}
                columns={columns}
                pagination={pagination}
                onPageChange={handlePageChange}
                searchable={true}
                searchPlaceholder="Search locations by province, district, sector..."
            />
        </div>
    );
};

export default Locations;

