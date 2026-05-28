// URL dan API Key proyek Supabase Anda
const SUPABASE_URL = 'https://znwjkljxzaemekpqjuie.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inpud2prbGp4emFlbWVrcHFqdWllIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzgxMzAxMjgsImV4cCI6MjA5MzcwNjEyOH0.8nxFWGALpgl0qoTwV-Tuz-YqqUyjyg72Wr_kRXXi1Qg';

// Inisialisasi Supabase Client dengan nama baru agar tidak bentrok
window.supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
