import { useEffect, useState } from 'react';
import { Search, Filter, Eye, DollarSign, TrendingUp, Calendar } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { LoadingSpinner } from './LoadingSpinner';
import { Modal } from './Modal';
import { Tooltip } from './Tooltip';
import { Toast } from './Toast';
import { mockDeals } from '../data/mockData';

interface Deal {
  id: string;
  client: string;
  deal_value: number;
  stage: 'negotiation' | 'proposal' | 'closed_won' | 'qualified';
  probability: number;
  created_at?: string;
}

export function Sales() {
  const [deals, setDeals] = useState<Deal[]>([]);
  const [filteredDeals, setFilteredDeals] = useState<Deal[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [stageFilter, setStageFilter] = useState('all');
  const [selectedDeal, setSelectedDeal] = useState<Deal | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<Deal | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadDeals();
  }, []);

  useEffect(() => {
    filterDeals();
  }, [searchTerm, stageFilter, deals]);

  async function loadDeals() {
    try {
      const { data, error } = await supabase
        .from('deals')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      const deals = data && data.length > 0 ? data : mockDeals.map((deal, idx) => ({
        id: `mock-${idx}`,
        client: deal.client,
        deal_value: deal.value,
        stage: deal.stage as 'negotiation' | 'proposal' | 'closed_won' | 'qualified',
        probability: deal.probability,
        created_at: new Date().toISOString(),
      }));

      setDeals(deals);
      setFilteredDeals(deals);
    } catch (error) {
      console.error('Error loading deals:', error);
      const deals = mockDeals.map((deal, idx) => ({
        id: `mock-${idx}`,
        client: deal.client,
        deal_value: deal.value,
        stage: deal.stage as 'negotiation' | 'proposal' | 'closed_won' | 'qualified',
        probability: deal.probability,
        created_at: new Date().toISOString(),
      }));
      setDeals(deals);
      setFilteredDeals(deals);
    } finally {
      setLoading(false);
    }
  }

  function filterDeals() {
    let filtered = deals;

    if (searchTerm) {
      filtered = filtered.filter((deal) =>
        deal.client.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (stageFilter !== 'all') {
      filtered = filtered.filter((deal) => deal.stage === stageFilter);
    }

    setFilteredDeals(filtered);
  }

  async function handleUpdateDeal() {
    if (!editForm) return;

    setSaving(true);
    try {
      if (editForm.id.startsWith('mock-')) {
        const updatedDeals = deals.map(d => d.id === editForm.id ? editForm : d);
        setDeals(updatedDeals);
        setSelectedDeal(editForm);
        setToast({ message: 'Deal updated successfully (mock data)', type: 'success' });
      } else {
        const { error } = await supabase
          .from('deals')
          .update({
            client: editForm.client,
            deal_value: editForm.deal_value,
            stage: editForm.stage,
            probability: editForm.probability,
          })
          .eq('id', editForm.id);

        if (error) throw error;

        const updatedDeals = deals.map(d => d.id === editForm.id ? editForm : d);
        setDeals(updatedDeals);
        setSelectedDeal(editForm);
        setToast({ message: 'Deal updated successfully', type: 'success' });
      }
      setIsEditing(false);
      setEditForm(null);
    } catch (error) {
      console.error('Error updating deal:', error);
      setToast({ message: 'Failed to update deal', type: 'error' });
    } finally {
      setSaving(false);
    }
  }

  const getStageBadge = (stage: string) => {
    const styles = {
      negotiation: 'bg-blue-100 dark:bg-blue-900/70 text-blue-800 dark:text-blue-200 border-blue-200 dark:border-blue-700',
      proposal: 'bg-yellow-100 dark:bg-yellow-900/70 text-yellow-800 dark:text-yellow-200 border-yellow-200 dark:border-yellow-700',
      closed_won: 'bg-green-100 dark:bg-green-900/70 text-green-800 dark:text-green-200 border-green-200 dark:border-green-700',
      qualified: 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 border-gray-200 dark:border-gray-600',
    };

    const labels = {
      negotiation: 'Negotiation',
      proposal: 'Proposal',
      closed_won: 'Closed Won',
      qualified: 'Qualified',
    };

    return (
      <span className={`px-3 py-1 rounded-full text-xs font-medium border ${styles[stage as keyof typeof styles]}`}>
        {labels[stage as keyof typeof labels]}
      </span>
    );
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-4 sm:space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">Sales Pipeline</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">Manage and track your sales opportunities.</p>
      </div>

      <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md border border-gray-100 dark:border-gray-700">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="search"
              placeholder="Search by client name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent transition-all bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder:text-gray-500 dark:placeholder:text-gray-400"
              aria-label="Search deals"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-gray-400" />
            <select
              value={stageFilter}
              onChange={(e) => setStageFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent transition-all bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
              aria-label="Filter by stage"
            >
              <option value="all">All Stages</option>
              <option value="qualified">Qualified</option>
              <option value="negotiation">Negotiation</option>
              <option value="proposal">Proposal</option>
              <option value="closed_won">Closed Won</option>
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md border border-gray-100 dark:border-gray-700">
          <p className="text-sm text-gray-600 dark:text-gray-300 mb-1">Total Pipeline Value</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-gray-50">
            ${deals.reduce((sum, deal) => sum + Number(deal.deal_value), 0).toLocaleString()}
          </p>
        </div>
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md border border-gray-100 dark:border-gray-700">
          <p className="text-sm text-gray-600 dark:text-gray-300 mb-1">Average Deal Size</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-gray-50">
            ${deals.length > 0 ? Math.round(deals.reduce((sum, deal) => sum + Number(deal.deal_value), 0) / deals.length).toLocaleString() : 0}
          </p>
        </div>
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md border border-gray-100 dark:border-gray-700">
          <p className="text-sm text-gray-600 dark:text-gray-300 mb-1">Total Deals</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-gray-50">{deals.length}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md border border-gray-100 dark:border-gray-700">
          <p className="text-sm text-gray-600 dark:text-gray-300 mb-1">Closed Won</p>
          <p className="text-2xl font-bold text-green-600 dark:text-green-300">
            {deals.filter((d) => d.stage === 'closed_won').length}
          </p>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-100 dark:border-gray-700 overflow-hidden">
        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
              <tr>
                <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                  <Tooltip content="The company or individual associated with this deal" position="top">
                    <span className="cursor-help">Client</span>
                  </Tooltip>
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                  <Tooltip content="The total estimated amount this deal will bring in if closed" position="top">
                    <span className="cursor-help">Deal Value</span>
                  </Tooltip>
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                  <Tooltip content="The current progress phase in the sales process (e.g., Qualified, Negotiation, Closed)" position="top">
                    <span className="cursor-help">Stage</span>
                  </Tooltip>
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                  <Tooltip content="The estimated likelihood that this deal will close successfully, based on its current stage" position="top">
                    <span className="cursor-help">Probability</span>
                  </Tooltip>
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {filteredDeals.map((deal) => (
                <tr
                  key={deal.id}
                  className="hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors cursor-pointer"
                >
                  <td className="px-3 sm:px-6 py-3 sm:py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900 dark:text-gray-100">{deal.client}</div>
                  </td>
                  <td className="px-3 sm:px-6 py-3 sm:py-4 whitespace-nowrap">
                    <div className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                      ${deal.deal_value.toLocaleString()}
                    </div>
                  </td>
                  <td className="px-3 sm:px-6 py-3 sm:py-4 whitespace-nowrap">{getStageBadge(deal.stage)}</td>
                  <td className="px-3 sm:px-6 py-3 sm:py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mr-2 max-w-[100px]">
                        <div
                          className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${deal.probability}%` }}
                        ></div>
                      </div>
                      <span className="text-sm text-gray-900 dark:text-gray-100 font-medium">{deal.probability}%</span>
                    </div>
                  </td>
                  <td className="px-3 sm:px-6 py-3 sm:py-4 whitespace-nowrap">
                    <button
                      onClick={() => {
                        setSelectedDeal(deal);
                        setIsModalOpen(true);
                      }}
                      className="flex items-center gap-2 px-3 py-1 text-sm font-medium text-blue-600 hover:text-blue-800 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-all"
                      aria-label={`View details for ${deal.client}`}
                    >
                      <Eye className="w-4 h-4" />
                      <span>View Details</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Card View */}
        <div className="md:hidden divide-y divide-gray-200 dark:divide-gray-700">
          {filteredDeals.map((deal) => (
            <div
              key={deal.id}
              className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100 mb-1">
                    {deal.client}
                  </h3>
                  <p className="text-lg font-bold text-gray-900 dark:text-gray-100">
                    ${deal.deal_value.toLocaleString()}
                  </p>
                </div>
                {getStageBadge(deal.stage)}
              </div>

              <div className="space-y-2 mb-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Probability</span>
                  <div className="flex items-center gap-2">
                    <div className="w-24 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${deal.probability}%` }}
                      ></div>
                    </div>
                    <span className="text-gray-900 dark:text-gray-100 font-medium">{deal.probability}%</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => {
                  setSelectedDeal(deal);
                  setIsModalOpen(true);
                }}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-all border border-blue-200 dark:border-blue-800"
                aria-label={`View details for ${deal.client}`}
              >
                <Eye className="w-4 h-4" />
                <span>View Details</span>
              </button>
            </div>
          ))}
        </div>

        {filteredDeals.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 dark:text-gray-400">No deals found matching your criteria.</p>
          </div>
        )}
      </div>


      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedDeal(null);
        }}
        title="Deal Details"
      >
        {selectedDeal && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex items-start gap-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div className="p-2 bg-blue-100 dark:bg-blue-900/50 rounded-lg">
                  <TrendingUp className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <Tooltip content="The company or individual associated with this deal" position="top">
                    <p className="text-sm text-gray-600 dark:text-gray-400 cursor-help">Client Name</p>
                  </Tooltip>
                  <p className="text-gray-900 dark:text-white font-semibold text-lg">{selectedDeal.client}</p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div className="p-2 bg-green-100 dark:bg-green-900/50 rounded-lg">
                  <DollarSign className="w-5 h-5 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <Tooltip content="The total estimated amount this deal will bring in if closed" position="top">
                    <p className="text-sm text-gray-600 dark:text-gray-400 cursor-help">Deal Value</p>
                  </Tooltip>
                  <p className="text-gray-900 dark:text-white font-semibold text-lg">
                    ${selectedDeal.deal_value.toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div className="p-2 bg-teal-100 dark:bg-teal-900/50 rounded-lg">
                  <TrendingUp className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                </div>
                <div>
                  <Tooltip content="The current progress phase in the sales process (e.g., Qualified, Negotiation, Closed)" position="top">
                    <p className="text-sm text-gray-600 dark:text-gray-400 cursor-help">Stage</p>
                  </Tooltip>
                  <div className="mt-1">{getStageBadge(selectedDeal.stage)}</div>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div className="p-2 bg-orange-100 dark:bg-orange-900/50 rounded-lg">
                  <TrendingUp className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                </div>
                <div>
                  <Tooltip content="The estimated likelihood that this deal will close successfully, based on its current stage" position="top">
                    <p className="text-sm text-gray-600 dark:text-gray-400 cursor-help">Probability</p>
                  </Tooltip>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2 max-w-[120px]">
                      <div
                        className="bg-blue-600 dark:bg-blue-500 h-2 rounded-full transition-all"
                        style={{ width: `${selectedDeal.probability}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-semibold text-gray-900 dark:text-white">{selectedDeal.probability}%</span>
                  </div>
                </div>
              </div>

              {selectedDeal.created_at && (
                <div className="flex items-start gap-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg col-span-2">
                  <div className="p-2 bg-gray-100 dark:bg-gray-600 rounded-lg">
                    <Calendar className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                  </div>
                  <div>
                    <Tooltip content="The date when this deal was first recorded in the system" position="top">
                      <p className="text-sm text-gray-600 dark:text-gray-400 cursor-help">Created Date</p>
                    </Tooltip>
                    <p className="text-gray-900 dark:text-white font-medium">
                      {new Date(selectedDeal.created_at).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Deal Notes</h3>
              <p className="text-gray-700 dark:text-gray-300">
                This deal is currently in the {selectedDeal.stage.replace('_', ' ')} stage with a {selectedDeal.probability}%
                probability of closing. The estimated value is ${selectedDeal.deal_value.toLocaleString()}.
              </p>
            </div>

            {!isEditing ? (
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setIsEditing(true);
                    setEditForm(selectedDeal);
                  }}
                  className="flex-1 px-4 py-2 bg-blue-600 dark:bg-blue-500 text-white rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors font-medium"
                >
                  Update Deal
                </button>
                <button
                  onClick={() => {
                    setIsModalOpen(false);
                    setSelectedDeal(null);
                  }}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors font-medium"
                >
                  Close
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Client Name
                    </label>
                    <input
                      type="text"
                      value={editForm?.client || ''}
                      onChange={(e) => setEditForm(editForm ? { ...editForm, client: e.target.value } : null)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Deal Value
                    </label>
                    <input
                      type="number"
                      value={editForm?.deal_value || 0}
                      onChange={(e) => setEditForm(editForm ? { ...editForm, deal_value: Number(e.target.value) } : null)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Stage
                    </label>
                    <select
                      value={editForm?.stage || 'qualified'}
                      onChange={(e) => setEditForm(editForm ? { ...editForm, stage: e.target.value as Deal['stage'] } : null)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="qualified">Qualified</option>
                      <option value="negotiation">Negotiation</option>
                      <option value="proposal">Proposal</option>
                      <option value="closed_won">Closed Won</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Probability (%)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={editForm?.probability || 0}
                      onChange={(e) => setEditForm(editForm ? { ...editForm, probability: Number(e.target.value) } : null)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={handleUpdateDeal}
                    disabled={saving}
                    className="flex-1 px-4 py-2 bg-blue-600 dark:bg-blue-500 text-white rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                  <button
                    onClick={() => {
                      setIsEditing(false);
                      setEditForm(null);
                    }}
                    disabled={saving}
                    className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
