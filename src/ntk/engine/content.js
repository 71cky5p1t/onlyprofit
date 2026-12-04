// Need to Know content: the ten companies (ids match src/scenes) and the departments' half-finished documents. Data only.
const NK_CONTENT = (() => {
  const COS = [
    { id: 'party', name: 'Jumbo Joy Party Hire', does: 'Jumping castles, clowns and party gear for hire.', accent: '#D9366F' },
    { id: 'funeral', name: 'Eternal Rest Funeral Group', does: 'Funerals, coffins and cremations.', accent: '#6B4F8A' },
    { id: 'mine', name: 'Deep Pit Resources', does: 'An open-cut mine and the people flown in to dig it.', accent: '#D4620F' },
    { id: 'retire', name: 'Sunny Acres Retirement Living', does: 'A retirement village with a waiting list.', accent: '#23806F' },
    { id: 'pets', name: 'Rainbow Bridge Pet Cremation', does: 'Cremations and keepsakes for dead pets.', accent: '#C94A64' },
    { id: 'office', name: 'Apex Synergy Holdings', does: 'Consultants. Nobody is sure what we sell.', accent: '#2F5FD9' },
    { id: 'motel', name: 'Sunset Motor Inn', does: 'A roadside motel with hourly rates.', accent: '#D46A1F' },
    { id: 'chook', name: 'Happy Hen Poultry', does: 'Chickens, in sheds, then in boxes.', accent: '#B87D0C' },
    { id: 'dental', name: 'Budget Smiles Dental', does: 'Cut-price dentistry.', accent: '#1F8FAB' },
    { id: 'wharf', name: "Neptune's Catch Seafood", does: 'A fishing wharf and seafood processor.', accent: '#C4382F' },
  ];
  // kind picks the stationery; ask is the blank the player fills
  const DOCS = [
    { dept: 'Marketing', kind: 'slide', title: 'Our Priorities This Quarter', ask: 'A priority' },
    { dept: 'Finance', kind: 'sheet', title: 'Budget Blowouts: Please Explain', ask: 'What we spent it on', amount: true },
    { dept: 'Human Resources', kind: 'memo', title: 'Effective Monday, all staff must', ask: 'A new rule' },
    { dept: 'Operations', kind: 'log', title: 'Incident Log: This Week', ask: 'What went wrong' },
    { dept: 'Legal', kind: 'register', title: 'Things We Could Be Sued For', ask: 'A risk' },
    { dept: 'Customer Care', kind: 'script', title: 'When They Complain, Say', ask: 'A line for staff' },
    { dept: 'The Board', kind: 'minutes', title: 'The Board Resolved To', ask: 'A resolution' },
    { dept: 'Recruitment', kind: 'ad', title: 'The Successful Applicant Will', ask: 'A requirement' },
  ];
  return { COS, DOCS };
})();
if (typeof module !== 'undefined') module.exports = NK_CONTENT;
