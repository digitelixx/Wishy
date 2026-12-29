import { ArrowRight } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

interface TemplateSummary {
  id?: number;
  title: string;
  description: string | null;
  categoryName: string | null;
  previewUrl?: string | null;
}

interface ExploreTrendingSectionProps {
  onExploreCategory: (query: string) => void;
  templates?: TemplateSummary[];
}

export interface TrendingFrameSpec {
  eyebrow: string;
  title: string;
  subtitle: string;
  bg: string;
  border: string;
  textColor: string;
  accentColor: string;
  symbol: string;
  fontStyle: 'serif' | 'italic' | 'sans';
}

export interface TrendingCategory {
  id: string;
  label: string;
  query: string;
  frames: TrendingFrameSpec[];
}

export const TRENDING_CATEGORIES: TrendingCategory[] = [
  {
    id: 'all',
    label: 'All Trending',
    query: '',
    frames: [
      { eyebrow: 'Royal Wedding', title: 'Aarav & Meera', subtitle: 'Save the Date', bg: '#0e192b', border: '#d8b66c', textColor: '#f2d59b', accentColor: '#dfb663', symbol: '✦', fontStyle: 'serif' },
      { eyebrow: 'Milestone', title: 'Thirty & Bold', subtitle: 'Birthday Invite', bg: '#faf5e8', border: '#e3cfa2', textColor: '#0e1726', accentColor: '#b98e3b', symbol: '✧', fontStyle: 'italic' },
      { eyebrow: 'Silver Jubilee', title: '25 Years', subtitle: 'Anniversary', bg: '#15392a', border: '#d8b66c', textColor: '#f2d59b', accentColor: '#dfb663', symbol: '❋', fontStyle: 'serif' },
      { eyebrow: 'New Baby', title: 'Oh Baby!', subtitle: 'Godh Bharai', bg: '#f9f1ef', border: '#e6cfc9', textColor: '#7d3a34', accentColor: '#c59a42', symbol: '◇', fontStyle: 'italic' },
      { eyebrow: 'Housewarming', title: 'Griha Pravesh', subtitle: 'Home Blessing', bg: '#ffffff', border: '#d7dfd9', textColor: '#163b2b', accentColor: '#c59a42', symbol: '✺', fontStyle: 'serif' },
      { eyebrow: 'Cocktail Eve', title: "Let's Toast", subtitle: 'Rooftop Night', bg: '#1b2434', border: '#c9a14e', textColor: '#f5dfb2', accentColor: '#c9a14e', symbol: '✶', fontStyle: 'sans' },
      { eyebrow: 'Sangeet Night', title: 'Dance & Beats', subtitle: 'Wedding Eve', bg: '#6e242a', border: '#e2bc78', textColor: '#fdf1dc', accentColor: '#f2d59b', symbol: '✦', fontStyle: 'italic' },
      { eyebrow: 'Minimal Invite', title: 'You Are Invited', subtitle: 'Modern Card', bg: '#f2f4f8', border: '#cfd8e6', textColor: '#0e1726', accentColor: '#b98e3b', symbol: '◇', fontStyle: 'sans' },
      { eyebrow: 'Mehendi', title: 'Henna & Marigold', subtitle: 'Afternoon Lawn', bg: '#edf3ee', border: '#c7d9cc', textColor: '#184230', accentColor: '#b98e3b', symbol: '❋', fontStyle: 'italic' },
      { eyebrow: 'Kids Party', title: 'Wild One', subtitle: '1st Birthday', bg: '#fcf8ec', border: '#e3cfa0', textColor: '#8d641d', accentColor: '#0e1726', symbol: '★', fontStyle: 'sans' },
      { eyebrow: 'Engagement', title: 'She Said Yes', subtitle: 'Ring Ceremony', bg: '#f6eef0', border: '#e2cbd1', textColor: '#6f2432', accentColor: '#c59a42', symbol: '✧', fontStyle: 'italic' },
      { eyebrow: 'Dinner Party', title: 'Table for 20', subtitle: 'Private Supper', bg: '#0d1522', border: '#d8b66c', textColor: '#f5e0b0', accentColor: '#dfb663', symbol: '✦', fontStyle: 'serif' },
      { eyebrow: 'Bridal Shower', title: 'Tea & Roses', subtitle: 'Sunday Brunch', bg: '#ffffff', border: '#e4d4af', textColor: '#8c641c', accentColor: '#b5372e', symbol: '❀', fontStyle: 'italic' },
      { eyebrow: 'Thank You', title: 'With Gratitude', subtitle: 'Keepsake Card', bg: '#21352c', border: '#dfbe75', textColor: '#f6e7c2', accentColor: '#f2d59b', symbol: '◇', fontStyle: 'serif' },
    ],
  },
  {
    id: 'wedding',
    label: 'Wedding',
    query: 'Wedding',
    frames: [
      { eyebrow: 'Save the Date', title: 'Ananya & Kabir', subtitle: 'Udaipur · Dec 14', bg: '#0e192b', border: '#d8b66c', textColor: '#f2d59b', accentColor: '#dfb663', symbol: '✦', fontStyle: 'serif' },
      { eyebrow: 'Haldi Morning', title: 'Marigold Glow', subtitle: 'Dress Yellow', bg: '#fcf3dc', border: '#e6c97a', textColor: '#8c6218', accentColor: '#cf8b1b', symbol: '❋', fontStyle: 'italic' },
      { eyebrow: 'Mehendi', title: 'Green & Gold', subtitle: 'Lawn Afternoon', bg: '#163d2d', border: '#d8b66c', textColor: '#f2d59b', accentColor: '#dfb663', symbol: '✧', fontStyle: 'serif' },
      { eyebrow: 'Sangeet Night', title: 'Rhythm & Lights', subtitle: '8 PM Onwards', bg: '#6e242a', border: '#e2bc78', textColor: '#fdf1dc', accentColor: '#f2d59b', symbol: '✶', fontStyle: 'italic' },
      { eyebrow: 'Roka Ceremony', title: 'Two Families', subtitle: 'Blessings & Tea', bg: '#faf6ee', border: '#e5d4b0', textColor: '#0e1726', accentColor: '#b98e3b', symbol: '◇', fontStyle: 'serif' },
      { eyebrow: 'Engagement', title: 'Ring Ceremony', subtitle: 'Forever Begins', bg: '#ffffff', border: '#e3d0d5', textColor: '#6d2531', accentColor: '#c59a42', symbol: '✦', fontStyle: 'italic' },
      { eyebrow: 'Pheras', title: 'Sacred Vows', subtitle: 'Evening Muhurat', bg: '#f7eee2', border: '#e3c7a2', textColor: '#7a3f18', accentColor: '#b98e3b', symbol: '✺', fontStyle: 'serif' },
      { eyebrow: 'Reception', title: 'Black Tie Gala', subtitle: 'Grand Ballroom', bg: '#101b2e', border: '#c9a14e', textColor: '#f5dfb2', accentColor: '#dfb663', symbol: '✦', fontStyle: 'sans' },
      { eyebrow: 'Minimal Serif', title: 'Riya & Dev', subtitle: 'Jaipur Palace', bg: '#f4f6fa', border: '#d2dae8', textColor: '#0e1726', accentColor: '#b98e3b', symbol: '◇', fontStyle: 'serif' },
      { eyebrow: 'Bachelorette', title: 'Last Fling', subtitle: 'Goa Weekend', bg: '#f5e8eb', border: '#e3c5cc', textColor: '#7a2535', accentColor: '#c59a42', symbol: '★', fontStyle: 'italic' },
      { eyebrow: 'Royal Crest', title: 'The Wedding', subtitle: 'Three Days', bg: '#203b2f', border: '#dfbe75', textColor: '#f6e7c2', accentColor: '#f2d59b', symbol: '❋', fontStyle: 'serif' },
      { eyebrow: 'Welcome Lunch', title: 'Garden Toast', subtitle: 'Day One', bg: '#edf3ee', border: '#c6d8cb', textColor: '#163d2d', accentColor: '#b98e3b', symbol: '✧', fontStyle: 'italic' },
      { eyebrow: 'Cocktail Eve', title: 'Starlight Bar', subtitle: 'Dress in Gold', bg: '#1d1c26', border: '#d4ae61', textColor: '#f3d89f', accentColor: '#d4ae61', symbol: '✦', fontStyle: 'sans' },
      { eyebrow: 'Itinerary Card', title: 'Wedding Guide', subtitle: 'All Events', bg: '#faf8f2', border: '#e3d5b8', textColor: '#5c4112', accentColor: '#0e1726', symbol: '◇', fontStyle: 'serif' },
    ],
  },
  {
    id: 'birthday',
    label: 'Birthday',
    query: 'Birthday',
    frames: [
      { eyebrow: 'Milestone', title: 'Thirty & Bold', subtitle: 'Cocktail Party', bg: '#0e192b', border: '#d8b66c', textColor: '#f2d59b', accentColor: '#dfb663', symbol: '✦', fontStyle: 'serif' },
      { eyebrow: 'Sweet 16', title: 'Golden Sixteen', subtitle: 'Evening Bash', bg: '#f7ebf0', border: '#e6cad6', textColor: '#7d2649', accentColor: '#c59a42', symbol: '✧', fontStyle: 'italic' },
      { eyebrow: '1st Birthday', title: 'Wild One', subtitle: 'Cake & Fun', bg: '#fcf6e6', border: '#e5cf9d', textColor: '#8d641d', accentColor: '#1d4935', symbol: '★', fontStyle: 'sans' },
      { eyebrow: '50th Jubilee', title: 'Cheers to 50', subtitle: 'Black & Gold', bg: '#18181f', border: '#dfb663', textColor: '#f5e0b0', accentColor: '#dfb663', symbol: '✺', fontStyle: 'serif' },
      { eyebrow: 'Surprise', title: 'Shh! Surprise', subtitle: 'Arrive by 7 PM', bg: '#7b2520', border: '#e5bc73', textColor: '#fcf3e3', accentColor: '#f2d59b', symbol: '✶', fontStyle: 'sans' },
      { eyebrow: 'Kids Party', title: 'Little Star', subtitle: 'Turning Four', bg: '#eef3f9', border: '#ccd8e8', textColor: '#163056', accentColor: '#c59a42', symbol: '★', fontStyle: 'italic' },
      { eyebrow: 'Brunch Invite', title: 'Sip & Cake', subtitle: 'Sunday 11 AM', bg: '#ffffff', border: '#e2d7c0', textColor: '#0e1726', accentColor: '#b98e3b', symbol: '◇', fontStyle: 'serif' },
      { eyebrow: 'Rooftop Eve', title: 'Turn Up 25', subtitle: 'DJ & Drinks', bg: '#142a22', border: '#d8b66c', textColor: '#f2d59b', accentColor: '#dfb663', symbol: '✦', fontStyle: 'sans' },
      { eyebrow: 'House Party', title: 'Vinyl & Wine', subtitle: 'Saturday 8 PM', bg: '#f5f2ea', border: '#ddd3bd', textColor: '#0e1726', accentColor: '#b98e3b', symbol: '❋', fontStyle: 'italic' },
      { eyebrow: 'Wish Card', title: 'Happy Birthday', subtitle: 'Best Wishes', bg: '#fbf3f2', border: '#e8d0cd', textColor: '#8d2b24', accentColor: '#c59a42', symbol: '✧', fontStyle: 'serif' },
      { eyebrow: '60th Milestone', title: 'Sixty & Fine', subtitle: 'Family Dinner', bg: '#15253e', border: '#e2c278', textColor: '#f6e3b8', accentColor: '#f2d59b', symbol: '◇', fontStyle: 'italic' },
      { eyebrow: 'Poolside', title: 'Splash & Sun', subtitle: 'Summer Vibes', bg: '#ecf5f2', border: '#c5ded4', textColor: '#164538', accentColor: '#c59a42', symbol: '✺', fontStyle: 'sans' },
      { eyebrow: 'Minimal Gold', title: 'Make a Wish', subtitle: 'Special Day', bg: '#c9a04b', border: '#b38b37', textColor: '#0e1726', accentColor: '#0e1726', symbol: '✦', fontStyle: 'serif' },
      { eyebrow: 'Evening Gala', title: 'Born to Shine', subtitle: 'Dress Code Chic', bg: '#211c1a', border: '#d8b468', textColor: '#f4d99f', accentColor: '#d8b468', symbol: '✶', fontStyle: 'italic' },
    ],
  },
  {
    id: 'anniversary',
    label: 'Anniversary',
    query: 'Anniversary',
    frames: [
      { eyebrow: 'Silver Jubilee', title: '25 Years', subtitle: 'Still in Love', bg: '#f2f4f8', border: '#cfd8e6', textColor: '#0e1726', accentColor: '#7a879a', symbol: '◇', fontStyle: 'serif' },
      { eyebrow: 'Golden Jubilee', title: '50 Years', subtitle: 'Pure Gold', bg: '#0e192b', border: '#d8b66c', textColor: '#f2d59b', accentColor: '#dfb663', symbol: '✦', fontStyle: 'serif' },
      { eyebrow: '1st Year', title: 'Paper & Love', subtitle: 'Happy 1st', bg: '#faf6ee', border: '#e5d4b0', textColor: '#6f4e16', accentColor: '#c59a42', symbol: '✧', fontStyle: 'italic' },
      { eyebrow: 'Dinner Invite', title: 'Together Always', subtitle: 'Evening Toast', bg: '#6e242a', border: '#e2bc78', textColor: '#fdf1dc', accentColor: '#f2d59b', symbol: '❋', fontStyle: 'italic' },
      { eyebrow: 'Wish Card', title: 'Forever & Ever', subtitle: 'Happy Day', bg: '#ffffff', border: '#e4d4af', textColor: '#0e1726', accentColor: '#b98e3b', symbol: '✦', fontStyle: 'serif' },
      { eyebrow: 'Vow Renewal', title: 'Still I Do', subtitle: 'Garden Lawn', bg: '#163d2d', border: '#d8b66c', textColor: '#f2d59b', accentColor: '#dfb663', symbol: '◇', fontStyle: 'italic' },
      { eyebrow: 'Pearl Year', title: '30 Wonderful', subtitle: 'Family Dinner', bg: '#f6f2ed', border: '#dfd4c6', textColor: '#3f352b', accentColor: '#b98e3b', symbol: '✺', fontStyle: 'serif' },
      { eyebrow: 'Ruby 40th', title: 'Forty Years', subtitle: 'Celebration', bg: '#5a1e24', border: '#dfbe75', textColor: '#f8e6d2', accentColor: '#f2d59b', symbol: '✶', fontStyle: 'sans' },
      { eyebrow: 'Decade', title: 'Ten Years', subtitle: 'Here is to Us', bg: '#1b2434', border: '#c9a14e', textColor: '#f5dfb2', accentColor: '#c9a14e', symbol: '✦', fontStyle: 'serif' },
      { eyebrow: 'Minimal Card', title: 'With All My Love', subtitle: 'Anniversary', bg: '#f7eef0', border: '#e4ccd2', textColor: '#7a2535', accentColor: '#c59a42', symbol: '✧', fontStyle: 'italic' },
      { eyebrow: 'Brunch', title: 'Toast to Love', subtitle: 'Sunday Noon', bg: '#edf3ee', border: '#c7d9cc', textColor: '#163d2d', accentColor: '#b98e3b', symbol: '◇', fontStyle: 'sans' },
      { eyebrow: 'Classic Gold', title: 'Two Hearts', subtitle: 'Timeless Bond', bg: '#fbf6ea', border: '#e3cfa0', textColor: '#8d641d', accentColor: '#0e1726', symbol: '❋', fontStyle: 'serif' },
      { eyebrow: 'Night Gala', title: 'One More Year', subtitle: 'Rooftop Dinner', bg: '#0c131f', border: '#dfb663', textColor: '#f5e0b0', accentColor: '#dfb663', symbol: '✦', fontStyle: 'italic' },
      { eyebrow: 'Sweet Card', title: 'Happy Anniversary', subtitle: 'Best Couple', bg: '#ffffff', border: '#d8dfe9', textColor: '#0e1726', accentColor: '#c59a42', symbol: '✺', fontStyle: 'sans' },
    ],
  },
  {
    id: 'baby',
    label: 'Baby Shower',
    query: 'Baby',
    frames: [
      { eyebrow: 'Baby Shower', title: 'Oh Baby!', subtitle: 'Join Our Joy', bg: '#faf6ee', border: '#e5d6b8', textColor: '#6f4e16', accentColor: '#c59a42', symbol: '✦', fontStyle: 'italic' },
      { eyebrow: 'Godh Bharai', title: 'Little Blessing', subtitle: 'Traditional', bg: '#f9ecea', border: '#e6c9c4', textColor: '#8a352c', accentColor: '#c59a42', symbol: '❋', fontStyle: 'serif' },
      { eyebrow: 'Welcome', title: 'Sweet Arrival', subtitle: 'Birth Card', bg: '#eef4f8', border: '#ccdae6', textColor: '#1f3e5c', accentColor: '#c59a42', symbol: '✧', fontStyle: 'italic' },
      { eyebrow: 'Namkaran', title: 'Naming Day', subtitle: 'Lunch & Puja', bg: '#edf4ef', border: '#c8dccd', textColor: '#1b4735', accentColor: '#b98e3b', symbol: '◇', fontStyle: 'serif' },
      { eyebrow: 'Announcement', title: 'Coming Soon', subtitle: 'Due Spring', bg: '#ffffff', border: '#e5d9c2', textColor: '#0e1726', accentColor: '#c59a42', symbol: '★', fontStyle: 'sans' },
      { eyebrow: 'Cradle Day', title: 'Little Star', subtitle: 'Family Blessings', bg: '#15253e', border: '#e2c278', textColor: '#f6e3b8', accentColor: '#f2d59b', symbol: '✦', fontStyle: 'italic' },
      { eyebrow: 'Tea Party', title: 'Baby Brunch', subtitle: 'Sunday 12 PM', bg: '#fbf4f6', border: '#e6ced6', textColor: '#7a2f46', accentColor: '#c59a42', symbol: '❋', fontStyle: 'serif' },
      { eyebrow: 'Annaprashan', title: 'First Rice', subtitle: 'Auspicious Day', bg: '#fcf5e3', border: '#e6cf9b', textColor: '#8c5e17', accentColor: '#1d4935', symbol: '✺', fontStyle: 'italic' },
      { eyebrow: 'Mundan', title: 'Blessed Day', subtitle: 'Family Puja', bg: '#f6f2ec', border: '#dfd3c1', textColor: '#5c4112', accentColor: '#b98e3b', symbol: '◇', fontStyle: 'serif' },
      { eyebrow: 'Aqiqah', title: 'Welcome Home', subtitle: 'Dawat Invite', bg: '#163d2d', border: '#d8b66c', textColor: '#f2d59b', accentColor: '#dfb663', symbol: '✧', fontStyle: 'italic' },
      { eyebrow: 'Baptism', title: 'Sweet Grace', subtitle: 'Church Service', bg: '#f2f5f9', border: '#d0dae6', textColor: '#1d324d', accentColor: '#b98e3b', symbol: '✦', fontStyle: 'serif' },
      { eyebrow: 'Minimal Card', title: 'Tiny Toes', subtitle: 'Boy or Girl', bg: '#ffffff', border: '#d8e0da', textColor: '#0e1726', accentColor: '#c59a42', symbol: '★', fontStyle: 'sans' },
      { eyebrow: 'Wish Card', title: 'Hello World', subtitle: 'Bundle of Joy', bg: '#f7f1e1', border: '#dfcaa0', textColor: '#8d641d', accentColor: '#0e1726', symbol: '◇', fontStyle: 'italic' },
      { eyebrow: 'Shower Invite', title: 'Sip & See', subtitle: 'Afternoon Tea', bg: '#edf2f0', border: '#c7d8d1', textColor: '#163d2d', accentColor: '#c59a42', symbol: '❋', fontStyle: 'serif' },
    ],
  },
  {
    id: 'housewarming',
    label: 'Housewarming',
    query: 'Griha Pravesh',
    frames: [
      { eyebrow: 'Griha Pravesh', title: 'New Home', subtitle: 'Puja & Lunch', bg: '#faf6ee', border: '#e5d4b0', textColor: '#7a4b16', accentColor: '#c59a42', symbol: '✺', fontStyle: 'serif' },
      { eyebrow: 'Housewarming', title: 'Home Sweet Home', subtitle: 'Join Us', bg: '#163d2d', border: '#d8b66c', textColor: '#f2d59b', accentColor: '#dfb663', symbol: '✦', fontStyle: 'italic' },
      { eyebrow: 'New Keys', title: 'Open House', subtitle: 'Tea & Snacks', bg: '#ffffff', border: '#d8dfe9', textColor: '#0e1726', accentColor: '#b98e3b', symbol: '◇', fontStyle: 'sans' },
      { eyebrow: 'Puja Invite', title: 'Vastu Shanti', subtitle: 'Morning Aarti', bg: '#fcf2e3', border: '#e6ca9c', textColor: '#8a4a16', accentColor: '#1d4935', symbol: '❋', fontStyle: 'serif' },
      { eyebrow: 'Evening Toast', title: 'Cheers to Home', subtitle: 'Dinner at 8', bg: '#0e192b', border: '#d8b66c', textColor: '#f2d59b', accentColor: '#dfb663', symbol: '✧', fontStyle: 'italic' },
      { eyebrow: 'Minimalist', title: 'Our New Place', subtitle: 'Come Visit', bg: '#f2f4f8', border: '#cfd8e6', textColor: '#0e1726', accentColor: '#c59a42', symbol: '✦', fontStyle: 'serif' },
      { eyebrow: 'Blessings', title: 'Warm Welcome', subtitle: 'Family Lunch', bg: '#edf3ee', border: '#c7d9cc', textColor: '#184230', accentColor: '#b98e3b', symbol: '◇', fontStyle: 'italic' },
      { eyebrow: 'Terrace Party', title: 'New Address', subtitle: 'Evening Hang', bg: '#1d2633', border: '#c9a14e', textColor: '#f5dfb2', accentColor: '#c9a14e', symbol: '✶', fontStyle: 'sans' },
      { eyebrow: 'Festive Card', title: 'Satyanarayan', subtitle: 'Puja Invite', bg: '#f9ece6', border: '#e6c8b8', textColor: '#87351e', accentColor: '#c59a42', symbol: '✺', fontStyle: 'serif' },
      { eyebrow: 'Warm Wish', title: 'Happy New Home', subtitle: 'Congratulations', bg: '#fbf6ea', border: '#e3cfa0', textColor: '#8d641d', accentColor: '#0e1726', symbol: '✦', fontStyle: 'italic' },
      { eyebrow: 'Royal Crest', title: 'Shubh Griha', subtitle: 'Traditional', bg: '#6e242a', border: '#e2bc78', textColor: '#fdf1dc', accentColor: '#f2d59b', symbol: '❋', fontStyle: 'serif' },
      { eyebrow: 'Garden Party', title: 'First Dinner', subtitle: 'Sunday 7 PM', bg: '#213d31', border: '#dfbe75', textColor: '#f6e7c2', accentColor: '#f2d59b', symbol: '✧', fontStyle: 'sans' },
      { eyebrow: 'Simple Card', title: 'New Chapter', subtitle: 'Save the Date', bg: '#f7f5f0', border: '#dfd9cd', textColor: '#0e1726', accentColor: '#b98e3b', symbol: '◇', fontStyle: 'serif' },
      { eyebrow: 'Gold Foil', title: 'Moved In!', subtitle: 'Pop By Soon', bg: '#ffffff', border: '#e4d4af', textColor: '#8c641c', accentColor: '#0e1726', symbol: '✦', fontStyle: 'italic' },
    ],
  },
  {
    id: 'party',
    label: 'Party',
    query: 'Party',
    frames: [
      { eyebrow: 'Cocktail Eve', title: "Let's Toast!", subtitle: 'Rooftop Lounge', bg: '#0e192b', border: '#d8b66c', textColor: '#f2d59b', accentColor: '#dfb663', symbol: '✦', fontStyle: 'serif' },
      { eyebrow: 'House Party', title: 'Saturday Night', subtitle: '8 PM Onwards', bg: '#1b2434', border: '#c9a14e', textColor: '#f5dfb2', accentColor: '#c9a14e', symbol: '✶', fontStyle: 'sans' },
      { eyebrow: 'Garden Soirée', title: 'Sip & Chill', subtitle: 'Sunday Brunch', bg: '#edf3ee', border: '#c7d9cc', textColor: '#163d2d', accentColor: '#b98e3b', symbol: '❋', fontStyle: 'italic' },
      { eyebrow: 'Dinner Club', title: 'Supper Night', subtitle: 'Five Courses', bg: '#faf6ee', border: '#e5d4b0', textColor: '#0e1726', accentColor: '#c59a42', symbol: '◇', fontStyle: 'serif' },
      { eyebrow: 'Wine & Cheese', title: 'Pour & Pair', subtitle: 'Friday 7 PM', bg: '#6e242a', border: '#e2bc78', textColor: '#fdf1dc', accentColor: '#f2d59b', symbol: '✧', fontStyle: 'italic' },
      { eyebrow: 'BBQ Invite', title: 'Grill & Groove', subtitle: 'Backyard Fun', bg: '#21382e', border: '#dfbe75', textColor: '#f6e7c2', accentColor: '#f2d59b', symbol: '★', fontStyle: 'sans' },
      { eyebrow: 'Disco Night', title: 'Dance Floor', subtitle: 'Live DJ Set', bg: '#0c131f', border: '#dfb663', textColor: '#f5e0b0', accentColor: '#dfb663', symbol: '✺', fontStyle: 'serif' },
      { eyebrow: 'Girls Night', title: 'Bubbly & Fun', subtitle: 'Dress in Pink', bg: '#f8ecf0', border: '#e6cad3', textColor: '#7a2642', accentColor: '#c59a42', symbol: '✦', fontStyle: 'italic' },
      { eyebrow: 'Game Night', title: 'Cards & Drinks', subtitle: 'BYOB Friday', bg: '#f2f4f8', border: '#cfd8e6', textColor: '#0e1726', accentColor: '#b98e3b', symbol: '◇', fontStyle: 'sans' },
      { eyebrow: 'Office Party', title: 'Team Mixer', subtitle: 'After Work', bg: '#ffffff', border: '#d8dfe9', textColor: '#0e1726', accentColor: '#c59a42', symbol: '✶', fontStyle: 'sans' },
      { eyebrow: 'Gold Gala', title: 'Midnight Chic', subtitle: 'Dress to Shine', bg: '#c9a04b', border: '#b38b37', textColor: '#0e1726', accentColor: '#0e1726', symbol: '✦', fontStyle: 'serif' },
      { eyebrow: 'Pool Party', title: 'Summer Splash', subtitle: '2 PM Onwards', bg: '#eef6f5', border: '#c5ded9', textColor: '#16453e', accentColor: '#b98e3b', symbol: '✧', fontStyle: 'italic' },
      { eyebrow: 'Farewell', title: 'One Last Toast', subtitle: 'Good Vibes', bg: '#fbf6ea', border: '#e3cfa0', textColor: '#8d641d', accentColor: '#0e1726', symbol: '❋', fontStyle: 'serif' },
      { eyebrow: 'Reunion', title: 'Back Together', subtitle: 'Old Friends', bg: '#15253e', border: '#e2c278', textColor: '#f6e3b8', accentColor: '#f2d59b', symbol: '◇', fontStyle: 'italic' },
    ],
  },
];

function triggerCharBurst(element: HTMLElement) {
  if (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return;
  }

  element.animate(
    [
      { transform: 'scale(1) translate3d(0, 0, 0)' },
      { transform: 'scale(0.82) translate3d(0, 4px, 0)', offset: 0.2 },
      { transform: 'scale(1.22) translate3d(0, -6px, 0)', offset: 0.55 },
      { transform: 'scale(1) translate3d(0, 0, 0)' },
    ],
    {
      duration: 520,
      easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
    }
  );
}

function InteractiveBurstPhrase({
  text,
  startOffset,
  active,
}: {
  text: string;
  startOffset: number;
  active: boolean;
}) {
  return (
    <>
      {Array.from(text).map((char, idx) => (
        <span
          key={idx}
          className={active ? 'animate-burst-char' : 'inline-block'}
          style={
            active
              ? { animationDelay: `${120 + (startOffset + idx) * 65}ms` }
              : undefined
          }
          onMouseEnter={(event) => {
            if (char !== ' ') {
              triggerCharBurst(event.currentTarget);
            }
          }}
        >
          {char === ' ' ? '\u00A0' : char}
        </span>
      ))}
    </>
  );
}

export function TrendingFrameCard({
  spec,
  previewUrl,
  title,
  onClick,
}: {
  spec: TrendingFrameSpec;
  previewUrl?: string | null;
  title?: string;
  onClick: () => void;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  const titleFont =
    spec.fontStyle === 'sans'
      ? '"Urbanist", Arial, sans-serif'
      : '"Cormorant Garamond", Georgia, serif';

  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex aspect-[3/4] w-full flex-col overflow-hidden rounded-[16px] p-1.5 text-center shadow-[0_10px_22px_-14px_rgba(14,23,38,0.22)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_32px_-14px_rgba(14,23,38,0.32)] focus:outline-none lg:aspect-auto lg:h-[clamp(165px,calc((100vh-295px)/2),258px)]"
      style={{
        backgroundColor: spec.bg,
        border: `1px solid ${spec.border}`,
      }}
      aria-label={`Browse ${title ?? spec.title}`}
    >
      {previewUrl && !imgFailed ? (
        <img
          src={previewUrl}
          alt={title ?? spec.title}
          onError={() => setImgFailed(true)}
          className="h-full w-full rounded-[11px] object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      ) : (
        <div
          className="flex h-full w-full flex-col items-center justify-between rounded-[11px] border px-2.5 py-3.5 lg:py-4"
          style={{ borderColor: `${spec.accentColor}45` }}
        >
          <span
            className="text-[6.5px] font-bold uppercase tracking-[0.18em] lg:text-[7px]"
            style={{ color: spec.textColor, opacity: 0.78 }}
          >
            {spec.eyebrow}
          </span>

          <div className="flex flex-col items-center gap-1.5 lg:gap-2">
            <span
              className="text-[20px] leading-none transition-transform duration-300 group-hover:scale-110 lg:text-[23px]"
              style={{ color: spec.accentColor }}
              aria-hidden="true"
            >
              {spec.symbol}
            </span>
            <span
              className={`text-[16px] leading-[1.12] sm:text-[18px] lg:text-[19px] ${spec.fontStyle === 'italic' ? 'italic font-semibold' : 'font-semibold'
                }`}
              style={{
                fontFamily: titleFont,
                color: spec.textColor,
              }}
            >
              {title ?? spec.title}
            </span>
            <div className="flex w-12 items-center gap-1.5">
              <span className="h-px flex-1" style={{ backgroundColor: spec.accentColor, opacity: 0.4 }} />
              <span className="h-1 w-1 rotate-45" style={{ backgroundColor: spec.accentColor, opacity: 0.7 }} />
              <span className="h-px flex-1" style={{ backgroundColor: spec.accentColor, opacity: 0.4 }} />
            </div>
          </div>

          <span
            className="text-[6.5px] font-semibold uppercase tracking-[0.16em] lg:text-[7px]"
            style={{ color: spec.textColor, opacity: 0.65 }}
          >
            {spec.subtitle}
          </span>
        </div>
      )}
    </button>
  );
}

export function ExploreTrendingSection({
  onExploreCategory,
  templates = [],
}: ExploreTrendingSectionProps) {
  const [activeId, setActiveId] = useState(TRENDING_CATEGORIES[0].id);
  const [headingVisible, setHeadingVisible] = useState(false);
  const [headingRef, setHeadingRef] = useState<HTMLHeadingElement | null>(null);

  useEffect(() => {
    if (!headingRef || headingVisible) return;
    if (typeof IntersectionObserver === 'undefined') {
      setHeadingVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setHeadingVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(headingRef);
    return () => observer.disconnect();
  }, [headingRef, headingVisible]);

  const activeCategory =
    TRENDING_CATEGORIES.find((cat) => cat.id === activeId) ??
    TRENDING_CATEGORIES[0];

  const matchedTemplates = useMemo(() => {
    if (!activeCategory.query) return templates;
    const q = activeCategory.query.toLowerCase();
    return templates.filter((tpl) => {
      const text = `${tpl.title} ${tpl.description ?? ''} ${tpl.categoryName ?? ''}`.toLowerCase();
      return text.includes(q);
    });
  }, [activeCategory, templates]);

  return (
    <section id="explore-trending-section" className="scroll-mt-[76px] bg-white">
      <div className="mx-auto w-full max-w-[1560px] px-6 sm:px-10 lg:px-14">
        {/* Heading with Burst + hover animation */}
        <div className="text-center">
          <h2
            ref={setHeadingRef}
            className="text-[34px] font-medium leading-tight tracking-[-0.025em] text-[#0e1726] sm:text-[40px] lg:text-[46px]"
            style={{ fontFamily: '"Urbanist", Arial, sans-serif' }}
          >
            <InteractiveBurstPhrase
              text="Popular picks for every "
              startOffset={0}
              active={headingVisible}
            />
            <span className="text-[#c59a42]">
              <InteractiveBurstPhrase
                text="celebration"
                startOffset={24}
                active={headingVisible}
              />
            </span>
          </h2>
        </div>

        {/* 7 Clean Rounded-[6px] Category Tabs + inline View All CTA */}
        <div
          className="mt-4 flex flex-wrap items-center justify-center gap-2"
          role="tablist"
          aria-label="Explore trending categories"
        >
          {TRENDING_CATEGORIES.map((category) => {
            const isActive = category.id === activeId;
            return (
              <button
                key={category.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveId(category.id)}
                className={`inline-flex items-center rounded-[6px] border px-3 py-1 text-[11.5px] font-medium transition ${isActive
                  ? 'border-[#0e1726] bg-[#0e1726] text-white shadow-[0_6px_14px_-8px_rgba(14,23,38,0.55)]'
                  : 'border-[#e4e1d8] bg-white text-[#0e1726] hover:border-[#c9a14e] hover:bg-[#fcfaf5]'
                  }`}
                style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
              >
                {category.label}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => onExploreCategory(activeCategory.query)}
            className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#d6bd85] bg-[#faf5e8] px-3 py-1 text-[11.5px] font-semibold text-[#8c641c] transition hover:border-[#0e1726] hover:bg-[#0e1726] hover:text-white"
            style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
          >
            <span>View all</span>
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>

        {/* Box-Free, Aligned 1 Row × 7 Columns */}
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7 lg:gap-3.5">
          {activeCategory.frames.slice(0, 7).map((spec, idx) => {
            const liveTpl = matchedTemplates[idx];
            return (
              <TrendingFrameCard
                key={`${activeCategory.id}-frame-${idx}`}
                spec={spec}
                previewUrl={liveTpl?.previewUrl}
                title={liveTpl?.title}
                onClick={() => onExploreCategory(activeCategory.query)}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
