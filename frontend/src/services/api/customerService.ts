import type { Customer, SupportTicket } from '@/types/customer';
import { API_CONFIG } from '@/utils/constants';
import { apiClient, delay } from './client';
import { mockStore } from '../mocks/mockApi';

export const customerService = {
  async getMe(customerId = 'CUST-101'): Promise<Customer> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.get<Customer>('/customers/me');
      return data;
    }
    await delay(280);
    return mockStore.customers.find((c) => c.id === customerId) ?? mockStore.customers[0];
  },

  async getAll(): Promise<Customer[]> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.get<Customer[]>('/customers');
      return data;
    }
    await delay(300);
    return [...mockStore.customers];
  },

  async updateProfile(customerId: string, patch: Partial<Customer>): Promise<Customer> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.patch<Customer>(`/customers/${customerId}`, patch);
      return data;
    }
    await delay(400);
    const idx = mockStore.customers.findIndex((c) => c.id === customerId);
    if (idx === -1) throw new Error('Customer not found');
    mockStore.customers[idx] = { ...mockStore.customers[idx], ...patch };
    return mockStore.customers[idx];
  },

  async getTickets(): Promise<SupportTicket[]> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.get<SupportTicket[]>('/support/tickets');
      return data;
    }
    await delay(250);
    return [...mockStore.tickets];
  },

  async createTicket(
    payload: Omit<SupportTicket, 'id' | 'status' | 'createdAt' | 'updatedAt'>,
  ): Promise<SupportTicket> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.post<SupportTicket>('/support/tickets', payload);
      return data;
    }
    await delay(450);
    const today = new Date().toISOString().slice(0, 10);
    const ticket: SupportTicket = {
      id: `TKT-2026-${303 + mockStore.tickets.length}`,
      status: 'Open',
      createdAt: today,
      updatedAt: today,
      ...payload,
    };
    mockStore.tickets.unshift(ticket);
    return ticket;
  },

  async escalateTicket(ticketId: string): Promise<SupportTicket> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.post<SupportTicket>(`/support/tickets/${ticketId}/escalate`);
      return data;
    }
    await delay(350);
    const ticket = mockStore.tickets.find((t) => t.id === ticketId);
    if (!ticket) throw new Error('Ticket not found');
    ticket.status = 'Escalated';
    ticket.priority = 'High';
    ticket.updatedAt = new Date().toISOString().slice(0, 10);
    return { ...ticket };
  },
};
