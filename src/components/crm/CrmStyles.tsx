export function CrmStyles() {
  return (
    <style>{`
      @keyframes spin { to { transform: rotate(360deg); } }
      @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
      @keyframes slideDown { from { opacity: 0; max-height: 0; } to { opacity: 1; max-height: 200px; } }
      .animate-slide-down { animation: slideDown 0.2s ease-out; }

      .crm-list-row:hover { background: rgba(255,255,255,0.02); }
      .crm-stats-grid { grid-template-columns: repeat(4, 1fr); }
      .crm-secondary-stats { grid-template-columns: repeat(4, 1fr); }
      .crm-dashboard-cols { grid-template-columns: 1.5fr 1fr; }
      .crm-detail-grid { grid-template-columns: 1fr 1fr; }
      .crm-form-row { grid-template-columns: 1fr 1fr; }
      .crm-table-header { display: none; }
      .crm-filter-bar { flex-wrap: nowrap; }

      .crm-sidebar { scrollbar-width: thin; scrollbar-color: #3d4e65 transparent; }
      .crm-sidebar::-webkit-scrollbar { width: 4px; }
      .crm-sidebar::-webkit-scrollbar-track { background: transparent; }
      .crm-sidebar::-webkit-scrollbar-thumb { background: #3d4e65; border-radius: 2px; }
      .crm-sidebar-item:hover { background: rgba(255,255,255,0.03) !important; color: #b0aaa5 !important; }
      .crm-sidebar-item-active:hover { background: rgba(255,126,95,0.12) !important; color: #ff7e5f !important; }
      .crm-sidebar-toggle:hover { background: rgba(255,255,255,0.05) !important; color: #9a918a !important; }
      .crm-sidebar-overlay { display: none; }
      .crm-mobile-menu-btn { display: none !important; }

      .crm-dashboard-stat { transition: transform 0.2s, box-shadow 0.2s !important; }
      .crm-dashboard-stat:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(0,0,0,0.15); }
      .crm-quick-action:hover { background: rgba(255,255,255,0.04) !important; border-color: rgba(255,126,95,0.3) !important; }

      .pipeline-card:hover { transform: translateY(-2px); box-shadow: 0 6px 16px rgba(0,0,0,0.3); border-color: rgba(255,126,95,0.3) !important; }
      .pipeline-card:active { cursor: grabbing; }
      .pipeline-grip { opacity: 0.3; }
      .pipeline-card:hover .pipeline-grip { opacity: 0.7; }

      .deal-score-layout { grid-template-columns: 1fr 1fr; }
      .crm-status-chips { scrollbar-width: none; -ms-overflow-style: none; }
      .crm-status-chips::-webkit-scrollbar { display: none; }

      @media (max-width: 768px) {
        .crm-sidebar {
          position: fixed !important; top: 64px !important; left: 0 !important;
          width: 260px !important; height: calc(100dvh - 64px) !important;
          transform: translateX(-100%); z-index: 90 !important;
          transition: transform 0.3s cubic-bezier(0.4,0,0.2,1) !important;
          background: rgba(18,22,28,0.98) !important;
        }
        .crm-sidebar-mobile-open { transform: translateX(0) !important; }
        .crm-sidebar-overlay { display: block !important; }
        .crm-sidebar-collapsed { width: 260px !important; }
        .crm-sidebar-collapse-row { display: none !important; }
        .crm-mobile-menu-btn { display: flex !important; }
        .crm-main-area { width: 100% !important; }
        .crm-stats-grid { grid-template-columns: 1fr 1fr !important; }
        .crm-secondary-stats { grid-template-columns: 1fr 1fr !important; }
        .crm-dashboard-cols { grid-template-columns: 1fr !important; }
        .crm-detail-grid { grid-template-columns: 1fr !important; }
        .crm-form-row { grid-template-columns: 1fr !important; }
        .crm-user-email { display: none !important; }
        .crm-filter-bar { flex-wrap: wrap !important; }
        .crm-filter-bar > div:first-child { flex: 1 0 100%; }
        .crm-filter-bar select { width: 100%; }
        .crm-form-modal { padding: 20px 16px !important; }
        .crm-logout-text { display: none; }
        .pipeline-board { scroll-snap-type: x mandatory; -webkit-overflow-scrolling: touch; }
        .pipeline-column { min-width: 280px !important; max-width: 85vw !important; scroll-snap-align: start; }
        .pipeline-grip { display: none !important; }
        .pipeline-move-btns { display: flex !important; }
        .deal-score-layout { grid-template-columns: 1fr !important; }
        .crm-contacts-grid { grid-template-columns: 1fr !important; }
      }

      @media (max-width: 380px) {
        .crm-stats-grid { grid-template-columns: 1fr !important; }
        .crm-secondary-stats { grid-template-columns: 1fr 1fr !important; }
        .pipeline-column { min-width: 260px !important; max-width: 90vw !important; }
        .deal-score-layout { grid-template-columns: 1fr !important; }
        .crm-contacts-grid { grid-template-columns: 1fr !important; }
      }

      @media (min-width: 769px) and (max-width: 1024px) {
        .crm-sidebar { width: 68px !important; }
        .crm-sidebar-collapsed { width: 68px !important; }
        .crm-stats-grid { grid-template-columns: repeat(2, 1fr) !important; }
        .crm-secondary-stats { grid-template-columns: repeat(2, 1fr) !important; }
        .crm-dashboard-cols { grid-template-columns: 1fr !important; }
        .pipeline-column { min-width: 220px !important; max-width: 240px !important; }
        .pipeline-move-btns { display: flex !important; }
        .deal-score-layout { grid-template-columns: 1fr !important; }
        .crm-contacts-grid { grid-template-columns: 1fr 1fr !important; }
      }

      @media (min-width: 1025px) {
        .crm-table-header { display: flex !important; }
        .pipeline-column { min-width: 200px !important; flex: 1 1 0 !important; max-width: none !important; }
        .pipeline-board { overflow-x: visible !important; }
        .pipeline-move-btns { display: none !important; }
      }
    `}</style>
  )
}
