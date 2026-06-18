import { create } from 'zustand';
import { supabase } from '../lib/supabase';

export const useLoanStore = create((set) => ({
  loans: [],
  loading: false,

  init: async () => {
    set({ loading: true });
    try {
      const { data: loans, error: loansError } = await supabase
        .from('loans')
        .select('*')
        .order('date_out', { ascending: false });

      if (loansError) throw loansError;

      set({ loans: loans || [] });
    } catch (err) {
      console.error("Error fetching data:", err.message);
    } finally {
      set({ loading: false });
    }
  },

  addLoan: async (loanData) => {
    const { data, error } = await supabase
      .from('loans')
      .insert([loanData])
      .select()
      .single();

    if (error) throw error;
    set((state) => ({ loans: [data, ...state.loans] }));
    return data.id;
  },

  updateLoan: async (id, changes) => {
    const { data, error } = await supabase
      .from('loans')
      .update(changes)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    set((state) => ({
      loans: state.loans.map(loan => loan.id === id ? data : loan)
    }));
  },

  deleteLoan: async (id) => {
    const { error } = await supabase
      .from('loans')
      .delete()
      .eq('id', id);

    if (error) throw error;
    set((state) => ({
      loans: state.loans.filter(loan => loan.id !== id)
    }));
  },

  markReturned: async (id) => {
    const date_returned = new Date().toISOString();
    const changes = { status: 'returned', date_returned };
    const { data, error } = await supabase
      .from('loans')
      .update(changes)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    set((state) => ({
      loans: state.loans.map(loan => loan.id === id ? data : loan)
    }));
  },

  clearAllData: async () => {
    const { error: loansErr } = await supabase.from('loans').delete().neq('id', 0);
    if (loansErr) throw loansErr;
    set({ loans: [] });
  },

  importData: async (loans) => {
    const { error: loansErr } = await supabase.from('loans').delete().neq('id', 0);
    if (loansErr) throw loansErr;

    const { error: lErr } = await supabase.from('loans').insert(loans);
    if (lErr) throw lErr;

    set({ loans });
  }
}));

export const getLoanStatus = (loan) => {
  if (loan.status === 'returned') return 'returned';
  if (loan.due_date && new Date(loan.due_date) < new Date()) return 'overdue';
  return 'active';
};
