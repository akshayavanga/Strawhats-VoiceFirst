/**
 * VoiceFirst - Telugu-First Voice-Based Business Assistant
 * Frontend Controller (Vanilla JavaScript)
 * 
 * Features:
 * 1. Full Telugu & English bilingual UI switching
 * 2. Mobile & Desktop navigation between Dashboard, Sales, Customers, Inventory, Reports
 * 3. Real Web Speech API voice recognition (te-IN & en-IN) with live transcript
 * 4. Transparent developer status (No fake AI claims; honest browser Speech-to-Text)
 * 5. Dynamic data tables, filter chips, and search for daily Kirana store workflows
 */

// ============================================================================
// 1. BILINGUAL TRANSLATIONS DICTIONARY (తెలుగు & English)
// ============================================================================
const translations = {
  te: {
    // App Header & Branding
    app_tagline: "చిరు వ్యాపారుల వాయిస్ అసిస్టెంట్",
    shop_name: "శ్రీ లక్ష్మి కిరాణా & జనరల్ స్టోర్స్",
    shop_location: "విజయవాడ • లైవ్ కౌంటర్",
    header_mic_label: "మాట్లాడండి",

    // Navigation Labels
    nav_dashboard: "హోమ్ (డ్యాష్‌బోర్డ్)",
    nav_dashboard_short: "హోమ్",
    nav_sales: "అమ్మకాలు (సేల్స్)",
    nav_sales_short: "అమ్మకాలు",
    nav_customers: "కస్టమర్లు & బాకీలు (ఉధార్)",
    nav_customers_short: "బాకీలు",
    nav_inventory: "సరుకులు & స్టాక్",
    nav_inventory_short: "సరుకులు",
    nav_reports: "నివేదికలు (రిపోర్ట్స్)",
    status_online: "సిస్టమ్ సిద్ధంగా ఉంది",

    // Dashboard Hero Banner
    voice_first_badge: "🎙️ వాయిస్ ఫస్ట్ అసిస్టెంట్",
    welcome_heading: "నమస్కారం! మైక్ నొక్కి మాట్లాడండి",
    welcome_subheading: "టైపింగ్ అవసరం లేకుండా అమ్మకాలు, బాకీలు మరియు సరుకుల నిల్వలు సులభంగా నిర్వహించండి.",
    voice_btn_speak: "ఇప్పుడే మాట్లాడండి",

    // Dashboard Metric Cards
    card_today_sales_title: "ఈరోజు అమ్మకాలు",
    card_sales_growth: "+14% నిన్నటి కంటే",
    card_sales_count: "మొత్తం 38 బిల్లులు",
    card_total_udhaar_title: "రావలసిన బాకీలు (ఉధార్)",
    card_udhaar_customers: "14 మంది ఖాతాదారులు",
    card_udhaar_urgent: "3 ఖాతాలు 15 రోజులు దాటాయి",
    card_stock_title: "అందుబాటులో ఉన్న సరుకులు",
    card_stock_unit: "రకాలు",
    card_low_stock_tag: "4 సరుకులు తక్కువగా ఉన్నాయి",
    card_stock_warning: "నూనె, కందిపప్పు స్టాక్ త్వరలో అయిపోతుంది",
    card_cash_drawer_title: "కౌంటర్ నగదు నిల్వ",
    card_cash_label: "గల్లా పెట్టె",
    card_cash_reconciled: "సాయంత్రం లెక్కకు సిద్ధంగా ఉంది",

    // Quick Actions
    quick_actions_title: "త్వరిత చర్యలు (Quick Actions)",
    action_new_sale: "కొత్త అమ్మకం నమోదు",
    action_new_sale_desc: "నగదు లేదా UPI బిల్లు",
    action_record_udhaar: "ఉధార్ ఖాతా నమోదు",
    action_record_udhaar_desc: "కస్టమర్ పేరు మీద రాయండి",
    action_check_stock: "సరుకుల తనిఖీ",
    action_check_stock_desc: "తక్కువ ఉన్న సరుకుల లిస్ట్",
    action_send_reminder: "వాట్సాప్ బాకీ రిమైండర్",
    action_send_reminder_desc: "కస్టమర్లకు గుర్తుచేయండి",

    // Dashboard Columns
    recent_sales_title: "ఇటీవలి అమ్మకాలు",
    view_all: "అన్నీ చూడండి →",
    low_stock_title: "⚠️ స్టాక్ హెచ్చరికలు",
    view_inventory: "సరుకుల లిస్ట్ →",
    reorder_action: "ఆర్డర్ చేయండి",

    // Sales View
    sales_view_title: "అమ్మకాల వివరాలు",
    sales_view_desc: "ఈరోజు జరిగిన లావాదేవీలు మరియు చెల్లింపుల జాబితా",
    btn_record_sale: "అమ్మకం రికార్డు చేయండి",
    sales_search_ph: "సరుకు లేదా బిల్లు నెంబర్ వెతకండి...",
    filter_all: "అన్నీ (All)",
    filter_cash: "నగదు (Cash)",
    filter_udhaar: "ఉధార్ (Credit)",

    // Customer / Udhaar View
    customers_view_title: "కస్టమర్ బాకీల ఖాతా (ఉధార్ ఖాటా)",
    customers_view_desc: "కస్టమర్ వారీగా మిగిలిన బాకీలు మరియు చెల్లింపుల వివరాలు",
    btn_new_udhaar_entry: "కొత్త ఉధార్ నమోదు",
    summary_total_pending: "మొత్తం బాకీ మొత్తం:",
    summary_active_debtors: "బాకీ ఉన్న కస్టమర్లు:",
    summary_collected_today: "ఈరోజు వసూలైనది:",
    customer_search_ph: "కస్టమర్ పేరు లేదా ఫోన్ నెంబర్ వెతకండి...",
    btn_collect: "చెల్లింపు తీసుకోండి",
    btn_reminder: "రిమైండర్",

    // Inventory View
    inventory_view_title: "సరుకుల నిల్వ (ఇన్వెంటరీ)",
    inventory_view_desc: "కిరాణా సరుకుల లభ్యత, ధరలు మరియు స్టాక్ స్థాయిలు",
    btn_add_stock_item: "కొత్త సరుకు చేర్చండి",
    inventory_search_ph: "సరుకు పేరు వెతకండి (ఉదా: బియ్యం, నూనె)...",
    filter_all_items: "అన్నీ (All)",
    filter_pulses: "పప్పులు & ధాన్యాలు",
    filter_oils: "నూనెలు & నెయ్యి",
    filter_daily: "నిత్యావసరాలు",
    filter_low_only: "⚠️ తక్కువ ఉన్నవి మాత్రమే",

    // Reports View
    reports_view_title: "వ్యాపార నివేదికలు & గణాంకాలు",
    reports_view_desc: "లాభాలు, అమ్మకాల తీరు మరియు వసూళ్ల వివరాలు",
    today_label: "తేదీ:",
    weekly_sales_overview: "ఈ వారపు అమ్మకాలు (వారం మొత్తం: ₹94,300)",
    payment_mode_dist: "చెల్లింపు పద్ధతుల భాగస్వామ్యం",
    top_selling_title: "అత్యధికంగా అమ్ముడైన సరుకులు (Top Sellers)",
    day_mon: "సోమ",
    day_tue: "మంగళ",
    day_wed: "బుధ",
    day_thu: "గురు",
    day_fri: "శుక్ర",
    day_sat: "శని",
    day_sun: "ఆది (నేడు)",
    cash_mode: "నగదు (Cash)",
    udhaar_mode: "ఉధార్ (Credit / బాకీ)",
    item_sugar: "చక్కెర (Sugar)",
    item_toordal: "కందిపప్పు (Toor Dal)",
    item_sunflower: "సన్‌ఫ్లవర్ నూనె (Oil)",
    item_rice: "సోనా మసూరి బియ్యం (Rice)",

    // Table Headers
    th_time: "సమయం",
    th_items: "సరుకులు",
    th_type: "రకం",
    th_amount: "మొత్తం",
    th_bill_id: "బిల్లు నం.",
    th_payment_mode: "చెల్లింపు విధానం",
    th_action: "చర్య",
    th_item_name: "సరుకు పేరు",
    th_category: "వర్గం",
    th_available_qty: "అందుబాటులో ఉన్న నిల్వ",
    th_unit_price: "ధర (యూనిట్)",
    th_stock_status: "స్థితి",

    // Voice Modal & Assistant
    voice_modal_title: "VoiceFirst వాయిస్ అసిస్టెంట్",
    voice_status_ready: "మైక్ సిద్ధంగా ఉంది. కింద ఉన్న బటన్ నొక్కి మాట్లాడండి.",
    voice_status_listening: "వింటున్నాను... మాట్లాడండి (Listening in Telugu...)",
    voice_status_error: "మైక్ అనుమతి లభించలేదు. దయచేసి బ్రౌజర్ అనుమతి ఇవ్వండి.",
    transcript_header: "మీరు మాట్లాడిన మాటలు (Live Transcript):",
    transcript_empty_hint: "(ఇక్కడ మీ మాటలు అక్షరాల రూపంలో కనిపిస్తాయి...)",
    btn_start_listening: "మైక్ ఆన్ చేయండి (Start)",
    btn_stop_listening: "ఆపండి (Stop)",
    suggestions_title: "💡 ఉదాహరణ మాటలు (Try saying):",
    honesty_title: "డెవలప్‌మెంట్ స్థితి:",
    honesty_body: "ఈ దశలో బ్రౌజర్ యొక్క సహజమైన Web Speech API (te-IN & en-IN) ద్వారా మాటలను నేరుగా రికార్డ్ చేసి టెక్స్ట్‌గా మారుస్తున్నాము. గుర్తించిన సరుకు, పరిమాణం మరియు మొత్తాన్ని సరిచూసి 'అమ్మకం ఖరారు చేయండి' నొక్కడం ద్వారా సేవ్ చేయవచ్చు.",
    btn_clear: "క్లియర్ చేయండి",
    btn_test_action: "కమాండ్ పరీక్షించు",
    floating_mic_label: "వాయిస్",

    // Manual Fallback & Confirmation Card
    manual_input_label: "⌨️ లేదా కమాండ్ టైప్ చేయండి (Manual Text Fallback):",
    manual_input_ph: "ఉదా: 5 కేజీల చక్కెర ₹220 నగదు",
    btn_parse_cmd: "ప్రాసెస్ చేయి",
    parsed_order_badge: "గుర్తించిన అమ్మకం (Detected Sale)",
    parsed_order_desc: "వివరాలు సరిచూసి ఖరారు చేయండి:",
    label_product: "సరుకు (Product):",
    label_quantity: "పరిమాణం (Qty):",
    label_amount: "మొత్తం (Amount ₹):",
    label_payment_mode: "చెల్లింపు (Payment):",
    opt_cash: "నగదు (Cash)",
    opt_udhaar: "ఉధార్ (Credit)",
    btn_cancel_sale: "రద్దు చేయండి (Cancel)",
    btn_confirm_sale: "అమ్మకం ఖరారు చేయండి (Confirm Sale)",
    error_mic_title: "మైక్రోఫోన్ అనుమతి అవసరం",
    error_mic_body: "బ్రౌజర్ అడ్రస్ బార్‌లో మైక్ ఐకాన్ నొక్కి 'Allow' చేయండి లేదా కింద ఉన్న మాన్యువల్ బాక్స్‌లో టైప్ చేయండి.",
    toast_sale_confirmed: "అమ్మకం విజయవంతంగా నమోదు చేయబడింది!",
    toast_sale_cancelled: "అమ్మకం నమోదు రద్దు చేయబడింది.",

    // Customer & Udhaar Management Modals
    modal_cust_title: "కస్టమర్ & ఉధార్ నిర్వహణ",
    modal_cust_subtitle: "నమోదు మరియు బాకీ లెక్కలు",
    tab_new_customer: "+ కొత్త కస్టమర్ నమోదు",
    tab_add_udhaar: "📝 ఉధార్ నమోదు చేయండి",
    form_label_cust_name: "కస్టమర్ పేరు (Customer Name) *",
    form_label_cust_phone: "ఫోన్ నెంబర్ (Mobile Number) *",
    form_label_initial_due: "పాత బాకీ ఉంటే మొత్తం (Initial Credit ₹ - Optional)",
    btn_save_customer: "✓ కస్టమర్ చేర్చండి (Save)",
    form_label_select_cust: "కస్టమర్‌ను ఎంచుకోండి (Select Customer) *",
    form_label_udhaar_amt: "ఉధార్ మొత్తం (Amount ₹) *",
    form_label_date: "తేదీ (Date) *",
    form_label_items_desc: "తీసుకున్న సరుకులు / వివరాలు (Items / Note)",
    btn_save_udhaar: "✓ ఉధార్ రికార్డు చేయండి",
    modal_repay_title: "బాకీ చెల్లింపు నమోదు",
    label_current_due: "మొత్తం మిగిలిన బాకీ:",
    form_label_repay_amt: "చెల్లించిన మొత్తం (Repayment Amount ₹) *",
    btn_pay_full: "పూర్తి బాకీ (Pay Full Due)",
    form_label_note: "గమనిక (Note - Optional)",
    btn_save_payment: "✓ చెల్లింపును నమోదు చేయండి",
    modal_history_title: "కస్టమర్ ఖాతా వివరాలు (Khata History)",
    btn_history: "ఖాతా",
    btn_close: "మూసివేయి",
    btn_cancel: "రద్దు చేయండి"
  },

  en: {
    // App Header & Branding
    app_tagline: "Voice-Based Assistant for Small Shop Owners",
    shop_name: "Sri Lakshmi Kirana & General Store",
    shop_location: "Vijayawada • Counter Live",
    header_mic_label: "Speak",

    // Navigation Labels
    nav_dashboard: "Home (Dashboard)",
    nav_dashboard_short: "Home",
    nav_sales: "Sales & Inflow",
    nav_sales_short: "Sales",
    nav_customers: "Customers & Udhaar",
    nav_customers_short: "Udhaar",
    nav_inventory: "Stock & Inventory",
    nav_inventory_short: "Stock",
    nav_reports: "Reports & Analytics",
    status_online: "System Ready",

    // Dashboard Hero Banner
    voice_first_badge: "🎙️ Voice-First Assistant",
    welcome_heading: "Welcome! Tap Mic to Speak Commands",
    welcome_subheading: "Manage sales, customer credit and stock without typing anything.",
    voice_btn_speak: "Speak Now",

    // Dashboard Metric Cards
    card_today_sales_title: "Today's Sales",
    card_sales_growth: "+14% vs yesterday",
    card_sales_count: "Total 38 Bills",
    card_total_udhaar_title: "Pending Udhaar (Credit)",
    card_udhaar_customers: "14 Customers",
    card_udhaar_urgent: "3 accounts > 15 days",
    card_stock_title: "Available Stock Items",
    card_stock_unit: "items",
    card_low_stock_tag: "4 Items Low in Stock",
    card_stock_warning: "Cooking Oil, Toor Dal running low",
    card_cash_drawer_title: "Cash in Counter Drawer",
    card_cash_label: "Cash Drawer",
    card_cash_reconciled: "Ready for evening closing",

    // Quick Actions
    quick_actions_title: "Quick Actions",
    action_new_sale: "Record New Sale",
    action_new_sale_desc: "Cash or UPI Payment",
    action_record_udhaar: "Record Udhaar Credit",
    action_record_udhaar_desc: "Add to customer khata",
    action_check_stock: "Check Stock Levels",
    action_check_stock_desc: "View low stock list",
    action_send_reminder: "WhatsApp Reminder",
    action_send_reminder_desc: "Notify credit customers",

    // Dashboard Columns
    recent_sales_title: "Recent Sales Transactions",
    view_all: "View All →",
    low_stock_title: "⚠️ Stock Alerts",
    view_inventory: "Inventory List →",
    reorder_action: "Reorder",

    // Sales View
    sales_view_title: "Sales Ledger",
    sales_view_desc: "Today's recorded transactions and payment receipts",
    btn_record_sale: "Record Sale",
    sales_search_ph: "Search item or bill number...",
    filter_all: "All",
    filter_cash: "Cash",
    filter_udhaar: "Udhaar (Credit)",

    // Customer / Udhaar View
    customers_view_title: "Customer Credit Ledger (Udhaar Khata)",
    customers_view_desc: "Customer balances, pending amounts and payment history",
    btn_new_udhaar_entry: "New Udhaar Entry",
    summary_total_pending: "Total Outstanding Due:",
    summary_active_debtors: "Pending Customers:",
    summary_collected_today: "Collected Today:",
    customer_search_ph: "Search customer name or phone...",
    btn_collect: "Record Payment",
    btn_reminder: "Reminder",

    // Inventory View
    inventory_view_title: "Store Inventory & Stock",
    inventory_view_desc: "Grocery items availability, unit rates and reorder levels",
    btn_add_stock_item: "Add New Item",
    inventory_search_ph: "Search item name (e.g. Rice, Oil)...",
    filter_all_items: "All Items",
    filter_pulses: "Pulses & Grains",
    filter_oils: "Oils & Ghee",
    filter_daily: "Daily Staples",
    filter_low_only: "⚠️ Low Stock Only",

    // Reports View
    reports_view_title: "Business Reports & Metrics",
    reports_view_desc: "Revenue breakdown, payment modes and top-moving products",
    today_label: "Date:",
    weekly_sales_overview: "Weekly Sales (Total: ₹94,300)",
    payment_mode_dist: "Payment Methods Share",
    top_selling_title: "Top Moving Products",
    day_mon: "Mon",
    day_tue: "Tue",
    day_wed: "Wed",
    day_thu: "Thu",
    day_fri: "Fri",
    day_sat: "Sat",
    day_sun: "Sun (Today)",
    cash_mode: "Cash",
    udhaar_mode: "Udhaar (Credit)",
    item_sugar: "Sugar",
    item_toordal: "Toor Dal",
    item_sunflower: "Sunflower Oil",
    item_rice: "Sona Masoori Rice",

    // Table Headers
    th_time: "Time",
    th_items: "Items",
    th_type: "Type",
    th_amount: "Amount",
    th_bill_id: "Bill #",
    th_payment_mode: "Payment Mode",
    th_action: "Action",
    th_item_name: "Item Name",
    th_category: "Category",
    th_available_qty: "In Stock",
    th_unit_price: "Rate / Unit",
    th_stock_status: "Status",

    // Voice Modal & Assistant
    voice_modal_title: "VoiceFirst Voice Assistant",
    voice_status_ready: "Microphone ready. Click Start below to speak.",
    voice_status_listening: "Listening... Please speak (en-IN)",
    voice_status_error: "Microphone access denied or unsupported.",
    transcript_header: "Live Transcript (Browser STT):",
    transcript_empty_hint: "(Your spoken words will appear here in real time...)",
    btn_start_listening: "Turn On Mic (Start)",
    btn_stop_listening: "Stop Listening",
    suggestions_title: "💡 Try saying:",
    honesty_title: "Development Status:",
    honesty_body: "Voice recognition runs natively in your browser via the Web Speech API (te-IN & en-IN). No fabricated responses are used. Spoken text is captured accurately, and you can confirm or edit the extracted sale before saving.",
    btn_clear: "Clear Text",
    btn_test_action: "Test Command",
    floating_mic_label: "Voice",

    // Manual Fallback & Confirmation Card
    manual_input_label: "⌨️ Or type command manually (Fallback):",
    manual_input_ph: "e.g.: 5 kg sugar 220 rupees cash",
    btn_parse_cmd: "Parse",
    parsed_order_badge: "Detected Sale",
    parsed_order_desc: "Review details and confirm:",
    label_product: "Product:",
    label_quantity: "Quantity:",
    label_amount: "Amount (₹):",
    label_payment_mode: "Payment Mode:",
    opt_cash: "Cash",
    opt_udhaar: "Udhaar (Credit)",
    btn_cancel_sale: "Cancel",
    btn_confirm_sale: "Confirm & Save Sale",
    error_mic_title: "Microphone Permission Required",
    error_mic_body: "Please click the microphone icon in your browser address bar and select 'Allow', or use manual text below.",
    toast_sale_confirmed: "Sale recorded and saved successfully!",
    toast_sale_cancelled: "Sale recording was cancelled.",

    // Customer & Udhaar Management Modals
    modal_cust_title: "Customer & Udhaar Management",
    modal_cust_subtitle: "Customer Registration and Credit Records",
    tab_new_customer: "+ Register New Customer",
    tab_add_udhaar: "📝 Record Udhaar (Credit)",
    form_label_cust_name: "Customer Name *",
    form_label_cust_phone: "Mobile Number *",
    form_label_initial_due: "Initial Pending Credit (₹ - Optional)",
    btn_save_customer: "✓ Save Customer",
    form_label_select_cust: "Select Customer *",
    form_label_udhaar_amt: "Credit Amount (₹) *",
    form_label_date: "Date *",
    form_label_items_desc: "Items Borrowed / Description",
    btn_save_udhaar: "✓ Record Udhaar",
    modal_repay_title: "Record Debt Repayment",
    label_current_due: "Current Balance Due:",
    form_label_repay_amt: "Repayment Amount (₹) *",
    btn_pay_full: "Pay Full Due",
    form_label_note: "Note (Optional)",
    btn_save_payment: "✓ Record Repayment",
    modal_history_title: "Customer Khata Ledger",
    btn_history: "Khata",
    btn_close: "Close",
    btn_cancel: "Cancel"
  }
};

// ============================================================================
// 2. MOCK BUSINESS DATA (Designed for Indian Kirana Retailers)
// ============================================================================
const storeData = {
  recentSales: [
    { id: "TXN-108", time: "10:15 AM", itemsTe: "కందిపప్పు 1kg, చక్కెర 2kg", itemsEn: "Toor Dal 1kg, Sugar 2kg", mode: "UPI", amount: 250 },
    { id: "TXN-107", time: "09:50 AM", itemsTe: "సన్‌ఫ్లవర్ నూనె 1L, ఉప్పు 1 pkt", itemsEn: "Sunflower Oil 1L, Salt 1 pkt", mode: "Cash", amount: 165 },
    { id: "TXN-106", time: "09:30 AM", itemsTe: "సోనా మసూరి బియ్యం 25kg", itemsEn: "Sona Masoori Rice 25kg", mode: "UPI", amount: 1400 },
    { id: "TXN-105", time: "09:10 AM", itemsTe: "టీ పొడి 250g, పాలు 2 pkts", itemsEn: "Tea Powder 250g, Milk 2 pkts", mode: "Udhaar", amount: 130, customer: "రాము (Ramu)" },
    { id: "TXN-104", time: "08:45 AM", itemsTe: "గోధుమ పిండి 5kg, వేరుశనగలు 1kg", itemsEn: "Atta 5kg, Peanuts 1kg", mode: "Cash", amount: 380 },
    { id: "TXN-103", time: "08:15 AM", itemsTe: "రవ్వ 1kg, బెల్లం 1kg", itemsEn: "Rava 1kg, Jaggery 1kg", mode: "UPI", amount: 110 }
  ],

  customers: [
    {
      id: "CUST-1",
      name: "రాము (Ramu Garu)",
      phone: "98480 12345",
      due: 1250,
      daysOverdue: 8,
      history: [
        { id: "TXN-C1-1", date: "2026-11-22", type: "debt", amount: 1500, desc: "కందిపప్పు 2kg, చక్కెర 5kg" },
        { id: "TXN-C1-2", date: "2026-11-25", type: "payment", amount: 250, desc: "నగదు చెల్లింపు", mode: "Cash" }
      ]
    },
    {
      id: "CUST-2",
      name: "రమేష్ రెడ్డి (Ramesh)",
      phone: "94401 67890",
      due: 2100,
      daysOverdue: 16,
      history: [
        { id: "TXN-C2-1", date: "2026-11-14", type: "debt", amount: 2100, desc: "సన్‌ఫ్లవర్ నూనె 2L, పంచదార 4kg" }
      ]
    },
    {
      id: "CUST-3",
      name: "వెంకటేశ్వర్లు (Venkatesh)",
      phone: "89852 44332",
      due: 850,
      daysOverdue: 5,
      history: [
        { id: "TXN-C3-1", date: "2026-11-25", type: "debt", amount: 1200, desc: "గోధుమ పిండి 5kg, నెయ్యి 500ml" },
        { id: "TXN-C3-2", date: "2026-11-27", type: "payment", amount: 350, desc: "UPI చెల్లింపు (PhonePe)", mode: "UPI" }
      ]
    },
    {
      id: "CUST-4",
      name: "లక్ష్మి అక్క (Lakshmi Akka)",
      phone: "91773 88122",
      due: 1450,
      daysOverdue: 12,
      history: [
        { id: "TXN-C4-1", date: "2026-11-18", type: "debt", amount: 1450, desc: "సోనా మసూరి బియ్యం 25kg" }
      ]
    },
    {
      id: "CUST-5",
      name: "శివ కుమార్ (Shiva)",
      phone: "99592 11009",
      due: 620,
      daysOverdue: 1,
      history: [
        { id: "TXN-C5-1", date: "2026-11-29", type: "debt", amount: 620, desc: "టీ పొడి, పాలు 4 pkts, బిస్కెట్లు" }
      ]
    },
    {
      id: "CUST-6",
      name: "శ్రీనివాస్ (Srinu)",
      phone: "96180 55432",
      due: 2150,
      daysOverdue: 22,
      history: [
        { id: "TXN-C6-1", date: "2026-11-08", type: "debt", amount: 2650, desc: "కిరాణా సరుకులు బస్తా" },
        { id: "TXN-C6-2", date: "2026-11-15", type: "payment", amount: 500, desc: "నగదు చెల్లింపు", mode: "Cash" }
      ]
    }
  ],

  inventory: [
    { id: 1, nameTe: "సోనా మసూరి బియ్యం (25kg)", nameEn: "Sona Masoori Rice (25kg)", cat: "daily", qty: 12, unit: "బస్తాలు", price: 1400, isLow: false },
    { id: 2, nameTe: "ప్రీమియం కందిపప్పు (Toor Dal)", nameEn: "Premium Toor Dal", cat: "pulses", qty: 4, unit: "kg", price: 160, isLow: true },
    { id: 3, nameTe: "ఫ్రీడం సన్‌ఫ్లవర్ నూనె (1L)", nameEn: "Freedom Sunflower Oil (1L)", cat: "oils", qty: 5, unit: "ప్యాకెట్లు", price: 130, isLow: true },
    { id: 4, nameTe: "చక్కెర (Sugar)", nameEn: "Refined Sugar", cat: "daily", qty: 45, unit: "kg", price: 45, isLow: false },
    { id: 5, nameTe: "ఆశీర్వాద్ గోధుమ పిండి (5kg)", nameEn: "Aashirvaad Atta (5kg)", cat: "daily", qty: 3, unit: "ప్యాకెట్లు", price: 240, isLow: true },
    { id: 6, nameTe: "వేరుశనగ గుళ్ళు (Groundnut)", nameEn: "Peanuts (Groundnuts)", cat: "pulses", qty: 18, unit: "kg", price: 140, isLow: false },
    { id: 7, nameTe: "విజయ నెయ్యి (500ml)", nameEn: "Vijaya Pure Ghee (500ml)", cat: "oils", qty: 2, unit: "డబ్బాలు", price: 340, isLow: true },
    { id: 8, nameTe: "టాటా ఉప్పు (Tata Salt 1kg)", nameEn: "Tata Iodized Salt (1kg)", cat: "daily", qty: 32, unit: "ప్యాకెట్లు", price: 25, isLow: false }
  ],

  stockAlerts: [
    { nameTe: "కందిపప్పు (Toor Dal)", nameEn: "Toor Dal", qty: "4 kg మాత్రమే మిగిలింది", qtyEn: "Only 4 kg left" },
    { nameTe: "సన్‌ఫ్లవర్ నూనె (Sunflower Oil)", nameEn: "Sunflower Oil", qty: "5 ప్యాకెట్లు మాత్రమే", qtyEn: "Only 5 packets left" },
    { nameTe: "గోధుమ పిండి (Atta 5kg)", nameEn: "Atta (5kg)", qty: "3 ప్యాకెట్లు మాత్రమే", qtyEn: "Only 3 packets left" },
    { nameTe: "నెయ్యి (Pure Ghee 500ml)", nameEn: "Pure Ghee 500ml", qty: "2 డబ్బాలు మాత్రమే", qtyEn: "Only 2 tins left" }
  ]
};

// ============================================================================
// 3. APPLICATION STATE
// ============================================================================
const appState = {
  currentLang: "te", // Default Telugu
  currentTab: "dashboard",
  isListening: false,
  recognitionInstance: null,
  speechSupported: false,
  transcriptText: ""
};

// ============================================================================
// 4. DOM ELEMENTS CACHE
// ============================================================================
const DOM = {
  btnLangTe: document.getElementById("btn-lang-te"),
  btnLangEn: document.getElementById("btn-lang-en"),
  navItems: document.querySelectorAll(".nav-item, .mobile-nav-item"),
  tabPanes: document.querySelectorAll(".tab-pane"),
  
  // Voice Elements
  headerMicTrigger: document.getElementById("header-mic-trigger"),
  floatingMicTrigger: document.getElementById("floating-mic-trigger"),
  dashboardHeroMicBtn: document.getElementById("dashboard-hero-mic-btn"),
  voiceModal: document.getElementById("voice-modal"),
  btnCloseVoiceModal: document.getElementById("btn-close-voice-modal"),
  btnToggleRecording: document.getElementById("btn-toggle-recording"),
  btnToggleRecordingText: document.getElementById("btn-toggle-recording-text"),
  voiceVisualizer: document.getElementById("voice-visualizer"),
  voiceStatusText: document.getElementById("voice-status-text"),
  voiceTranscriptOutput: document.getElementById("voice-transcript-output"),
  voiceLangIndicator: document.getElementById("voice-lang-indicator"),
  btnClearTranscript: document.getElementById("btn-clear-transcript"),
  btnSimulateCommand: document.getElementById("btn-simulate-command"),
  sampleChipsContainer: document.getElementById("sample-chips-container"),

  // Error Banner & Fallback Controls
  voiceErrorBanner: document.getElementById("voice-error-banner"),
  voiceErrorTitle: document.getElementById("voice-error-title"),
  voiceErrorMessage: document.getElementById("voice-error-message"),
  btnDismissError: document.getElementById("btn-dismiss-error"),
  manualCommandInput: document.getElementById("manual-command-input"),
  btnParseManual: document.getElementById("btn-parse-manual"),

  // Parsed Order Confirmation Card
  parsedConfirmationCard: document.getElementById("parsed-confirmation-card"),
  btnDismissParsed: document.getElementById("btn-dismiss-parsed"),
  parsedProductInput: document.getElementById("parsed-product-input"),
  parsedQtyInput: document.getElementById("parsed-qty-input"),
  parsedAmountInput: document.getElementById("parsed-amount-input"),
  parsedPaymentMode: document.getElementById("parsed-payment-mode"),
  btnConfirmSale: document.getElementById("btn-confirm-sale"),
  btnCancelSale: document.getElementById("btn-cancel-sale"),

  // Live Dashboard Metrics
  dashSalesTotal: document.getElementById("dash-sales-total"),
  dashSalesCount: document.getElementById("dash-sales-count"),
  dashSalesSplit: document.getElementById("dash-sales-split"),
  dashCashDrawer: document.getElementById("dash-cash-drawer"),
  dashUdhaarTotal: document.getElementById("dash-udhaar-total"),
  dashUdhaarCustomers: document.getElementById("dash-udhaar-customers"),
  dashUdhaarUrgent: document.getElementById("dash-udhaar-urgent"),
  
  // Data Containers
  dashboardRecentSalesTbody: document.getElementById("dashboard-recent-sales-tbody"),
  dashboardLowStockList: document.getElementById("dashboard-low-stock-list"),
  salesFullTbody: document.getElementById("sales-full-tbody"),
  salesSearchInput: document.getElementById("sales-search-input"),
  salesFilterChips: document.getElementById("sales-filter-chips"),
  customersCardsContainer: document.getElementById("customers-cards-container"),
  customerSearchInput: document.getElementById("customer-search-input"),
  inventoryTbody: document.getElementById("inventory-tbody"),
  inventorySearchInput: document.getElementById("inventory-search-input"),
  inventoryFilterChips: document.getElementById("inventory-filter-chips"),
  
  // Customer & Udhaar Management Controls
  btnOpenRegisterCustomer: document.getElementById("btn-open-register-customer"),
  summaryTotalUdhaar: document.getElementById("summary-total-udhaar"),
  summaryActiveCustomers: document.getElementById("summary-active-customers"),
  summaryCollectedToday: document.getElementById("summary-collected-today"),

  // Customer & Udhaar Modal Elements
  customerModal: document.getElementById("customer-modal"),
  btnCloseCustomerModal: document.getElementById("btn-close-customer-modal"),
  tabBtnNewCust: document.getElementById("tab-btn-new-cust"),
  tabBtnNewUdhaar: document.getElementById("tab-btn-new-udhaar"),
  formRegisterCustomer: document.getElementById("form-register-customer"),
  regCustName: document.getElementById("reg-cust-name"),
  regCustPhone: document.getElementById("reg-cust-phone"),
  regCustInitialDue: document.getElementById("reg-cust-initial-due"),
  btnCancelRegCust: document.getElementById("btn-cancel-reg-cust"),
  formAddUdhaar: document.getElementById("form-add-udhaar"),
  udhaarSelectCustomer: document.getElementById("udhaar-select-customer"),
  udhaarAmount: document.getElementById("udhaar-amount"),
  udhaarDate: document.getElementById("udhaar-date"),
  udhaarItemsDesc: document.getElementById("udhaar-items-desc"),
  btnCancelAddUdhaar: document.getElementById("btn-cancel-add-udhaar"),

  // Repayment Modal Elements
  repaymentModal: document.getElementById("repayment-modal"),
  btnCloseRepaymentModal: document.getElementById("btn-close-repayment-modal"),
  repayCustId: document.getElementById("repay-cust-id"),
  repayCustNameDisp: document.getElementById("repay-cust-name-disp"),
  repayCustPhoneDisp: document.getElementById("repay-cust-phone-disp"),
  repayCustDueDisp: document.getElementById("repay-cust-due-disp"),
  formRecordRepayment: document.getElementById("form-record-repayment"),
  repayAmount: document.getElementById("repay-amount"),
  btnPayFullAmount: document.getElementById("btn-pay-full-amount"),
  repayPaymentMode: document.getElementById("repay-payment-mode"),
  repayDate: document.getElementById("repay-date"),
  repayNote: document.getElementById("repay-note"),
  btnCancelRepayment: document.getElementById("btn-cancel-repayment"),

  // Customer Ledger Modal Elements
  customerHistoryModal: document.getElementById("customer-history-modal"),
  btnCloseHistoryModal: document.getElementById("btn-close-history-modal"),
  btnCloseHistoryFooter: document.getElementById("btn-close-history-footer"),
  historyCustTitle: document.getElementById("history-cust-title"),
  historyCurrentBalance: document.getElementById("history-current-balance"),
  historyCustPhoneBadge: document.getElementById("history-cust-phone-badge"),
  customerHistoryTbody: document.getElementById("customer-history-tbody"),

  // Quick Actions & Modals
  btnQuickSale: document.getElementById("btn-quick-sale"),
  btnQuickUdhaar: document.getElementById("btn-quick-udhaar"),
  btnQuickStock: document.getElementById("btn-quick-stock"),
  btnQuickReminder: document.getElementById("btn-quick-reminder"),
  btnAddSaleManual: document.getElementById("btn-add-sale-manual"),
  btnAddCustomerUdhaar: document.getElementById("btn-add-customer-udhaar"),
  btnAddItemModal: document.getElementById("btn-add-item-modal"),
  toastContainer: document.getElementById("toast-container")
};

// ============================================================================
// 5. INITIALIZATION
// ============================================================================
document.addEventListener("DOMContentLoaded", () => {
  // Check stored language preference if exists
  const savedLang = localStorage.getItem("voicefirst_lang");
  if (savedLang && (savedLang === "te" || savedLang === "en")) {
    appState.currentLang = savedLang;
  }

  // Load saved sales and customers from localStorage (Requirements #7 & #8)
  loadSalesFromStorage();
  loadCustomersFromStorage();

  // Setup Web Speech API
  initWebSpeech();

  // Apply Language & Render
  applyLanguage(appState.currentLang);
  renderAllViews();

  // Attach Event Listeners
  attachEventListeners();
});

// ============================================================================
// 6. LANGUAGE SWITCHER (TELUGU & ENGLISH)
// ============================================================================
function applyLanguage(lang) {
  appState.currentLang = lang;
  localStorage.setItem("voicefirst_lang", lang);

  // Update HTML lang attribute
  document.documentElement.lang = lang;

  // Update Active Button styling
  if (lang === "te") {
    DOM.btnLangTe.classList.add("active");
    DOM.btnLangEn.classList.remove("active");
  } else {
    DOM.btnLangEn.classList.add("active");
    DOM.btnLangTe.classList.remove("active");
  }

  // Update all [data-i18n] text nodes
  const i18nElements = document.querySelectorAll("[data-i18n]");
  i18nElements.forEach(el => {
    const key = el.getAttribute("data-i18n");
    if (translations[lang] && translations[lang][key]) {
      el.textContent = translations[lang][key];
    }
  });

  // Update all [data-i18n-placeholder] attributes
  const placeholderElements = document.querySelectorAll("[data-i18n-placeholder]");
  placeholderElements.forEach(el => {
    const key = el.getAttribute("data-i18n-placeholder");
    if (translations[lang] && translations[lang][key]) {
      el.setAttribute("placeholder", translations[lang][key]);
    }
  });

  // Update speech recognition modal language indicator
  if (DOM.voiceLangIndicator) {
    DOM.voiceLangIndicator.textContent = lang === "te" 
      ? "భాష: తెలుగు (te-IN)" 
      : "Language: English (en-IN)";
  }

  // Update sample voice command chips according to language
  renderSampleChips(lang);

  // Re-render dynamic components with translated data
  renderAllViews();
}

function renderSampleChips(lang) {
  if (!DOM.sampleChipsContainer) return;

  const samples = lang === "te" ? [
    "5 కేజీల చక్కెర ₹220 నగదు",
    "2 ప్యాకెట్లు నూనె 260 రూపాయలు",
    "1 కేజీ కందిపప్పు 160 రూపాయలు ఫోన్‌పే",
    "సోనా మసూరి బియ్యం 25 కేజీలు 1400"
  ] : [
    "5 kg Sugar sale ₹220 Cash",
    "2 packets Sunflower Oil 260 rupees",
    "1 kg Toor Dal 160 UPI",
    "25 kg Rice 1400"
  ];

  DOM.sampleChipsContainer.innerHTML = samples.map(text => `
    <button type="button" class="sample-chip" data-sample="${text}">
      "${text}"
    </button>
  `).join("");

  // Attach click to fill transcript and automatically parse for user confirmation
  DOM.sampleChipsContainer.querySelectorAll(".sample-chip").forEach(chip => {
    chip.addEventListener("click", () => {
      const sampleText = chip.getAttribute("data-sample");
      setTranscript(sampleText);
      if (DOM.manualCommandInput) DOM.manualCommandInput.value = sampleText;
      const parsed = parseSalesCommand(sampleText);
      if (parsed) {
        showParsedOrderCard(parsed);
      }
      showToast(lang === "te" ? "కమాండ్ ఎంచుకోబడింది. వివరాలు సరిచూడండి." : "Sample command loaded. Review details.", "info");
    });
  });
}

// ============================================================================
// 7. TAB NAVIGATION CONTROLLER
// ============================================================================
function switchTab(tabId) {
  appState.currentTab = tabId;

  // Update navigation items active state (both sidebar and mobile bottom nav)
  DOM.navItems.forEach(item => {
    if (item.getAttribute("data-tab") === tabId) {
      item.classList.add("active");
    } else {
      item.classList.remove("active");
    }
  });

  // Show corresponding tab pane, hide others
  DOM.tabPanes.forEach(pane => {
    if (pane.id === `tab-${tabId}`) {
      pane.classList.add("active");
    } else {
      pane.classList.remove("active");
    }
  });

  // Scroll main view to top on switch
  const mainContent = document.getElementById("main-content");
  if (mainContent) mainContent.scrollTop = 0;
}

// ============================================================================
// 8. DATA RENDERING LOGIC
// ============================================================================
function renderAllViews() {
  renderDashboard();
  renderSales();
  renderCustomers();
  renderInventory();
  updateDashboardSalesMetrics();
  updateDashboardUdhaarMetrics();
}

/**
 * Render Dashboard Recent Sales & Stock Alerts
 */
function renderDashboard() {
  const isTe = appState.currentLang === "te";

  // 1. Recent Sales
  if (DOM.dashboardRecentSalesTbody) {
    const previewSales = storeData.recentSales.slice(0, 4);
    DOM.dashboardRecentSalesTbody.innerHTML = previewSales.map(sale => `
      <tr>
        <td><strong>${sale.time}</strong></td>
        <td>${isTe ? sale.itemsTe : sale.itemsEn}</td>
        <td><span class="badge ${getBadgeClass(sale.mode)}">${getModeLabel(sale.mode, isTe)}</span></td>
        <td class="text-right"><strong>₹${sale.amount}</strong></td>
      </tr>
    `).join("");
  }

  // 2. Low Stock Alerts
  if (DOM.dashboardLowStockList) {
    DOM.dashboardLowStockList.innerHTML = storeData.stockAlerts.map(alert => `
      <li class="stock-alert-item">
        <div class="stock-alert-info">
          <span class="stock-item-name">${isTe ? alert.nameTe : alert.nameEn}</span>
          <span class="stock-item-qty">${isTe ? alert.qty : alert.qtyEn}</span>
        </div>
        <button type="button" class="btn-reorder-pill" onclick="handleReorderClick('${alert.nameEn}')">
          ${isTe ? "ఆర్డర్ చేయి" : "Reorder"}
        </button>
      </li>
    `).join("");
  }
}

/**
 * Render Full Sales Ledger with Filters
 */
function renderSales(filterMode = "all", searchQuery = "") {
  if (!DOM.salesFullTbody) return;
  const isTe = appState.currentLang === "te";

  let filtered = storeData.recentSales;

  // Filter by payment mode
  if (filterMode && filterMode !== "all") {
    filtered = filtered.filter(s => s.mode.toLowerCase() === filterMode.toLowerCase());
  }

  // Search filter
  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase();
    filtered = filtered.filter(s => 
      s.id.toLowerCase().includes(q) ||
      s.itemsTe.toLowerCase().includes(q) ||
      s.itemsEn.toLowerCase().includes(q)
    );
  }

  if (filtered.length === 0) {
    DOM.salesFullTbody.innerHTML = `
      <tr>
        <td colspan="6" style="text-align: center; padding: 2rem; color: var(--text-muted);">
          ${isTe ? "లావాదేవీలు కనుగొనబడలేదు" : "No transactions found"}
        </td>
      </tr>
    `;
    return;
  }

  DOM.salesFullTbody.innerHTML = filtered.map(sale => `
    <tr>
      <td><code>${sale.id}</code></td>
      <td>${sale.time}</td>
      <td><strong>${isTe ? sale.itemsTe : sale.itemsEn}</strong></td>
      <td><span class="badge ${getBadgeClass(sale.mode)}">${getModeLabel(sale.mode, isTe)}</span></td>
      <td class="text-right"><strong>₹${sale.amount}</strong></td>
      <td class="text-center">
        <button type="button" class="link-btn" onclick="showToast('${isTe ? "బిల్లు వివరాలు కాపీ చేయబడ్డాయి" : "Receipt details copied"}', 'info')">
          ${isTe ? "రసీదు" : "Receipt"}
        </button>
      </td>
    </tr>
  `).join("");
}

/**
 * Render Customer Udhaar Cards Grid
 */
function renderCustomers(searchQuery = "") {
  if (!DOM.customersCardsContainer) return;
  const isTe = appState.currentLang === "te";

  let list = storeData.customers;
  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase();
    list = list.filter(c => c.name.toLowerCase().includes(q) || c.phone.includes(q));
  }

  if (list.length === 0) {
    DOM.customersCardsContainer.innerHTML = `
      <div style="grid-column: 1/-1; text-align: center; padding: 3rem 1.5rem; background: var(--bg-card); border-radius: var(--radius-lg); border: 1px dashed var(--border-color);">
        <p style="font-size: 1.1rem; color: var(--text-muted); margin-bottom: 1rem;">
          ${isTe ? "🔍 కస్టమర్ వివరాలు కనుగొనబడలేదు" : "🔍 No matching customers found"}
        </p>
        <button type="button" class="btn btn-primary" onclick="openCustomerModal('new-cust')">
          + ${isTe ? "కొత్త కస్టమర్‌ను చేర్చండి" : "Add New Customer"}
        </button>
      </div>
    `;
    return;
  }

  DOM.customersCardsContainer.innerHTML = list.map(c => {
    // Determine latest transaction description & date
    let lastActivity = isTe ? "కొత్త ఖాతా" : "New Account";
    if (Array.isArray(c.history) && c.history.length > 0) {
      const latestTxn = c.history[c.history.length - 1];
      lastActivity = `${latestTxn.date}: ${latestTxn.desc || (latestTxn.type === 'debt' ? (isTe ? 'ఉధార్' : 'Credit') : (isTe ? 'చెల్లింపు' : 'Repayment'))}`;
    }

    const hasDue = (Number(c.due) || 0) > 0;

    return `
      <div class="customer-card ${hasDue ? '' : 'cust-cleared'}">
        <div class="cust-card-top">
          <div style="display: flex; gap: 0.75rem; align-items: center;">
            <div class="cust-avatar" style="${!hasDue ? 'background-color: #d1fae5; color: #065f46;' : ''}">
              ${c.name.charAt(0)}
            </div>
            <div class="cust-info">
              <h4>${c.name}</h4>
              <span class="cust-phone">📞 ${c.phone}</span>
            </div>
          </div>
          <div class="cust-due-badge">
            <span class="due-label">${isTe ? "బాకీ మొత్తం" : "Balance Due"}</span>
            <span class="due-amount" style="color: ${hasDue ? 'var(--danger)' : 'var(--success)'};">
              ${hasDue ? `₹${Number(c.due).toLocaleString('en-IN')}` : (isTe ? "✓ బాకీ లేదు" : "✓ Nil Due")}
            </span>
          </div>
        </div>

        <div class="cust-card-mid">
          <span style="display: block; text-overflow: ellipsis; overflow: hidden; white-space: nowrap;" title="${lastActivity}">
            ${isTe ? "చివరి లావాదేవీ:" : "Last Activity:"} <strong>${lastActivity}</strong>
          </span>
          ${hasDue && c.daysOverdue ? `
            <span style="color: ${c.daysOverdue > 15 ? 'var(--danger)' : 'var(--text-muted)'}; font-weight: 600; font-size: 0.72rem; display: block; margin-top: 0.2rem;">
              ⏳ ${c.daysOverdue} ${isTe ? "రోజులుగా బాకీ ఉంది" : "days overdue"}
            </span>
          ` : ''}
        </div>

        <div class="cust-actions-row">
          ${hasDue ? `
            <button type="button" class="btn-collect" onclick="openRepaymentModal('${c.id}')" title="${isTe ? 'బాకీ వసూలు' : 'Collect Repayment'}">
              ✓ ${isTe ? "వసూలు" : "Collect"}
            </button>
          ` : `
            <button type="button" class="btn-collect" style="background-color: var(--primary);" onclick="openCustomerModal('new-udhaar', '${c.id}')" title="${isTe ? 'కొత్త ఉధార్' : 'Add Credit'}">
              + ${isTe ? "ఉధార్" : "+ Credit"}
            </button>
          `}
          
          <button type="button" class="btn-history" onclick="openCustomerHistoryModal('${c.id}')" title="${isTe ? 'ఖాతా వివరాలు' : 'View Khata'}">
            📖 ${isTe ? "ఖాతా" : "Khata"}
          </button>

          ${hasDue ? `
            <button type="button" class="btn-whatsapp" onclick="handleSendWhatsAppReminder('${c.name.replace(/'/g, "\\'")}', '${c.phone}', ${c.due})" title="${isTe ? 'వాట్సాప్ రిమైండర్' : 'WhatsApp'}">
              💬 ${isTe ? "రిమైండర్" : "WhatsApp"}
            </button>
          ` : ''}
        </div>
      </div>
    `;
  }).join("");
}

/**
 * Render Inventory Table
 */
function renderInventory(selectedCategory = "all", searchQuery = "") {
  if (!DOM.inventoryTbody) return;
  const isTe = appState.currentLang === "te";

  let items = storeData.inventory;

  // Filter category
  if (selectedCategory === "low") {
    items = items.filter(item => item.isLow);
  } else if (selectedCategory && selectedCategory !== "all") {
    items = items.filter(item => item.cat === selectedCategory);
  }

  // Filter search
  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase();
    items = items.filter(item => 
      item.nameTe.toLowerCase().includes(q) || 
      item.nameEn.toLowerCase().includes(q)
    );
  }

  if (items.length === 0) {
    DOM.inventoryTbody.innerHTML = `
      <tr>
        <td colspan="6" style="text-align: center; padding: 2rem; color: var(--text-muted);">
          ${isTe ? "సరుకులు కనుగొనబడలేదు" : "No inventory items found"}
        </td>
      </tr>
    `;
    return;
  }

  DOM.inventoryTbody.innerHTML = items.map(item => `
    <tr>
      <td><strong>${isTe ? item.nameTe : item.nameEn}</strong></td>
      <td><span class="badge" style="background: var(--bg-card-subtle); color: var(--text-muted);">${getCategoryLabel(item.cat, isTe)}</span></td>
      <td><strong>${item.qty} ${item.unit}</strong></td>
      <td>₹${item.price} / ${item.unit}</td>
      <td>
        <span class="badge ${item.isLow ? 'badge-lowstock' : 'badge-instock'}">
          ${item.isLow ? (isTe ? "⚠️ తక్కువగా ఉంది" : "Low Stock") : (isTe ? "సరిపడా ఉంది" : "In Stock")}
        </span>
      </td>
      <td class="text-center">
        <button type="button" class="link-btn" onclick="showToast('${isTe ? "స్టాక్ నవీకరణ" : "Stock update"} (${item.nameEn})', 'info')">
          ${isTe ? "సవరించు" : "Edit"}
        </button>
      </td>
    </tr>
  `).join("");
}

// Helpers for badges & labels
function getBadgeClass(mode) {
  if (mode === "UPI") return "badge-upi";
  if (mode === "Cash") return "badge-cash";
  return "badge-udhaar";
}

function getModeLabel(mode, isTe) {
  if (mode === "Cash") return isTe ? "నగదు" : "Cash";
  if (mode === "Udhaar") return isTe ? "ఉధార్" : "Udhaar";
  return "UPI";
}

function getCategoryLabel(cat, isTe) {
  if (cat === "pulses") return isTe ? "పప్పులు" : "Pulses";
  if (cat === "oils") return isTe ? "నూనెలు" : "Oils";
  return isTe ? "నిత్యావసరాలు" : "Daily Staples";
}

// ============================================================================
// 9. LOCALSTORAGE PERSISTENCE & DASHBOARD METRICS ENGINE (Requirement #8 & #9)
// ============================================================================
const SALES_STORAGE_KEY = "voicefirst_sales_records";

function loadSalesFromStorage() {
  try {
    const saved = localStorage.getItem(SALES_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        storeData.recentSales = parsed;
      }
    }
  } catch (err) {
    console.warn("Could not load sales from localStorage:", err);
  }
}

function saveSalesToStorage() {
  try {
    localStorage.setItem(SALES_STORAGE_KEY, JSON.stringify(storeData.recentSales));
  } catch (err) {
    console.warn("Could not save sales to localStorage:", err);
  }
  updateDashboardSalesMetrics();
}

function updateDashboardSalesMetrics() {
  let totalAmount = 0;
  let upiTotal = 0;
  let cashTotal = 0;
  const billCount = storeData.recentSales.length;

  storeData.recentSales.forEach(s => {
    const amt = Number(s.amount) || 0;
    totalAmount += amt;
    if (s.mode === "UPI") {
      upiTotal += amt;
    } else if (s.mode === "Cash") {
      cashTotal += amt;
    }
  });

  const isTe = appState.currentLang === "te";

  if (DOM.dashSalesTotal) {
    DOM.dashSalesTotal.textContent = `₹${totalAmount.toLocaleString('en-IN')}`;
  }
  if (DOM.dashSalesCount) {
    DOM.dashSalesCount.textContent = isTe 
      ? `మొత్తం ${billCount} బిల్లులు` 
      : `Total ${billCount} Bills`;
  }
  if (DOM.dashSalesSplit) {
    DOM.dashSalesSplit.textContent = `UPI: ₹${upiTotal.toLocaleString('en-IN')} | Cash: ₹${cashTotal.toLocaleString('en-IN')}`;
  }
  if (DOM.dashCashDrawer) {
    DOM.dashCashDrawer.textContent = `₹${cashTotal.toLocaleString('en-IN')}`;
  }
}

const CUSTOMERS_STORAGE_KEY = "voicefirst_customers_data";

function calculateCustomerDue(customer) {
  if (!Array.isArray(customer.history)) {
    customer.history = [];
  }
  const calculatedDue = customer.history.reduce((sum, h) => {
    const amt = Number(h.amount) || 0;
    return h.type === "debt" ? sum + amt : sum - amt;
  }, 0);
  customer.due = Math.max(0, calculatedDue);
  return customer.due;
}

function loadCustomersFromStorage() {
  try {
    const saved = localStorage.getItem(CUSTOMERS_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        storeData.customers = parsed;
      }
    }
    // Calculate dues dynamically from transaction history
    storeData.customers.forEach(c => calculateCustomerDue(c));
  } catch (err) {
    console.warn("Could not load customers from localStorage:", err);
  }
  updateDashboardUdhaarMetrics();
}

function saveCustomersToStorage() {
  try {
    storeData.customers.forEach(c => calculateCustomerDue(c));
    localStorage.setItem(CUSTOMERS_STORAGE_KEY, JSON.stringify(storeData.customers));
  } catch (err) {
    console.warn("Could not save customers to localStorage:", err);
  }
  updateDashboardUdhaarMetrics();
}

function updateDashboardUdhaarMetrics() {
  let totalPendingUdhaar = 0;
  let activeDebtorsCount = 0;
  let urgentCount = 0;
  let todayCollectedAmount = 0;

  const todayStr = new Date().toISOString().split("T")[0];

  storeData.customers.forEach(c => {
    const due = Number(c.due) || 0;
    if (due > 0) {
      totalPendingUdhaar += due;
      activeDebtorsCount++;
      if (c.daysOverdue > 15) {
        urgentCount++;
      }
    }

    if (Array.isArray(c.history)) {
      c.history.forEach(h => {
        if (h.type === "payment" && h.date === todayStr) {
          todayCollectedAmount += Number(h.amount) || 0;
        }
      });
    }
  });

  const isTe = appState.currentLang === "te";

  // Dashboard Card Elements
  if (DOM.dashUdhaarTotal) {
    DOM.dashUdhaarTotal.textContent = `₹${totalPendingUdhaar.toLocaleString('en-IN')}`;
  }
  if (DOM.dashUdhaarCustomers) {
    DOM.dashUdhaarCustomers.textContent = isTe 
      ? `${activeDebtorsCount} మంది ఖాతాదారులు` 
      : `${activeDebtorsCount} Pending Customers`;
  }
  if (DOM.dashUdhaarUrgent) {
    DOM.dashUdhaarUrgent.textContent = isTe 
      ? `${urgentCount} ఖాతాలు 15 రోజులు దాటాయి` 
      : `${urgentCount} accounts > 15 days`;
  }

  // Customers Tab Summary Banner Elements
  if (DOM.summaryTotalUdhaar) {
    DOM.summaryTotalUdhaar.textContent = `₹${totalPendingUdhaar.toLocaleString('en-IN')}`;
  }
  if (DOM.summaryActiveCustomers) {
    DOM.summaryActiveCustomers.textContent = isTe 
      ? `${activeDebtorsCount} మంది` 
      : `${activeDebtorsCount} customers`;
  }
  if (DOM.summaryCollectedToday) {
    DOM.summaryCollectedToday.textContent = `₹${todayCollectedAmount.toLocaleString('en-IN')}`;
  }
}

// ============================================================================
// 10. SALES COMMAND PARSER FOR TELUGU & ENGLISH (Requirements #6 & #7)
// ============================================================================
function parseSalesCommand(rawText) {
  if (!rawText || !rawText.trim()) return null;
  const text = rawText.trim();
  const lower = text.toLowerCase();

  let product = "";
  let qty = "";
  let amount = 0;
  let mode = "Cash";

  // 1. Detect Payment Mode (Cash, UPI, Udhaar)
  if (/(ఫోన్‌పే|ఫోన్ పే|గూగుల్‌పే|పేటీఎం|ఆన్‌లైన్|upi|phonepe|gpay|paytm|online)/i.test(lower)) {
    mode = "UPI";
  } else if (/(ఉధార్|ఉదార్|బాకీ|credit|udhaar)/i.test(lower)) {
    mode = "Udhaar";
  } else if (/(నగదు|క్యాష్|cash)/i.test(lower)) {
    mode = "Cash";
  }

  // 2. Extract Quantity (number + unit)
  // Handles Telugu & English units: కేజీలు, kg, ప్యాకెట్లు, packets, లీటర్లు, litres, బస్తాలు, etc.
  const qtyRegex = /(\d+(?:\.\d+)?)\s*(?:కేజీల|కేజీలు|కేజీ|కిలోలు|కిలోల|కిలో|kg|kgs|గ్రాములు|గ్రామ్|గ్రా|g|gm|grams|లీటర్లు|లీటరు|లీ|l|ltr|litres|liter|liters|ప్యాకెట్లు|ప్యాకెట్|packets|packet|pkt|pkts|బస్తాలు|బస్తా|bags|bag|డబ్బాలు|డబ్బా|tins|tin|బాటిల్స్|బాటిల్|bottles|bottle)/i;
  const qtyMatch = text.match(qtyRegex);
  let cleanedText = text;

  if (qtyMatch) {
    qty = qtyMatch[0];
    cleanedText = cleanedText.replace(qtyMatch[0], " ");
  }

  // 3. Extract Amount (₹, రూపాయలు, rs, rupees, or standalone number)
  const explicitAmtRegex = /(?:₹|రూ\.?|రూపాయలు|rs\.?|inr|rupees)\s*(\d+(?:\.\d+)?)/i;
  const explicitAmtMatch = cleanedText.match(explicitAmtRegex);

  if (explicitAmtMatch) {
    amount = parseFloat(explicitAmtMatch[1]);
    cleanedText = cleanedText.replace(explicitAmtMatch[0], " ");
  } else {
    // Look for number following rupees or trailing amount
    const trailingAmtRegex = /(\d+(?:\.\d+)?)\s*(?:రూ\.?|రూపాయలు|rs\.?|inr|rupees)/i;
    const trailingMatch = cleanedText.match(trailingAmtRegex);
    if (trailingMatch) {
      amount = parseFloat(trailingMatch[1]);
      cleanedText = cleanedText.replace(trailingMatch[0], " ");
    } else {
      // Find remaining standalone integer
      const numMatches = [...cleanedText.matchAll(/\b(\d+(?:\.\d+)?)\b/g)];
      if (numMatches.length > 0) {
        const lastNum = numMatches[numMatches.length - 1];
        amount = parseFloat(lastNum[1]);
        cleanedText = cleanedText.replace(lastNum[0], " ");
      }
    }
  }

  // 4. Extract Product Name using Kirana Store Knowledge Base
  const productDictionary = [
    { key: "చక్కెర (Sugar)", regex: /(చక్కెర|పంచదార|షుగర్|sugar)/i },
    { key: "కందిపప్పు (Toor Dal)", regex: /(కందిపప్పు|కంది పప్పు|తోర్ దాల్|toor dal|toor|tuar dal)/i },
    { key: "సన్‌ఫ్లవర్ నూనె (Sunflower Oil)", regex: /(సన్‌ఫ్లవర్ నూనె|సన్ ఫ్లవర్ నూనె|ఆయిల్|నూనె|sunflower oil|cooking oil|oil)/i },
    { key: "సోనా మసూరి బియ్యం (Rice)", regex: /(సోనా మసూరి|సోనా మసూరి బియ్యం|బియ్యం|రైస్|rice)/i },
    { key: "గోధుమ పిండి (Atta)", regex: /(గోధుమ పిండి|ఆశీర్వాద్|పిండి|atta|wheat flour)/i },
    { key: "విజయ నెయ్యి (Ghee)", regex: /(విజయ నెయ్యి|నెయ్యి|గీ|ghee)/i },
    { key: "టాటా ఉప్పు (Salt)", regex: /(టాటా ఉప్పు|ఉప్పు|salt)/i },
    { key: "టీ పొడి (Tea Powder)", regex: /(టీ పొడి|టీపొడి|టీ|tea powder|tea)/i },
    { key: "పాలు (Milk)", regex: /(పాలు|milk)/i },
    { key: "వేరుశనగలు (Peanuts)", regex: /(వేరుశనగలు|వేరుశనగ గుళ్ళు|పల్లీలు|peanuts|groundnut)/i },
    { key: "మిరపకాయలు / కారం (Chilli)", regex: /(మిరపకాయలు|కారం పొడి|కారం|chilli|mirchi)/i },
    { key: "సబ్బు (Soap)", regex: /(సబ్బు|సబ్బులు|soap)/i },
    { key: "మినపప్పు (Urad Dal)", regex: /(మినపప్పు|urad dal|urad)/i },
    { key: "శనగపిండి (Besan)", regex: /(శనగపిండి|శనగ పిండి|besan|gram flour)/i }
  ];

  for (const p of productDictionary) {
    if (p.regex.test(text)) {
      product = p.key;
      break;
    }
  }

  // Fallback: Use cleaned residual text if not in predefined list
  if (!product) {
    let residual = cleanedText
      .replace(/(అమ్మకం|అమ్మాను|రాయండి|సేల్|sale|record|నగదు|క్యాష్|cash|ఫోన్‌పే|ఆన్‌లైన్|upi|phonepe|రూపాయలు|రూ|rs|rupees|inr|గారికి|కి|కోసం)/gi, " ")
      .replace(/[^\w\s\u0C00-\u0C7F]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (residual) {
      product = residual;
    } else {
      product = appState.currentLang === "te" ? "కిరాణా సరుకు (Kirana Item)" : "Kirana Item";
    }
  }

  return {
    product,
    qty: qty || (appState.currentLang === "te" ? "1 యూనిట్" : "1 unit"),
    amount: amount || 0,
    mode
  };
}

// ============================================================================
// 11. CONFIRMATION & COMMAND REVIEW (Requirements #4, #5 & #8)
// ============================================================================
function showParsedOrderCard(parsed) {
  if (!parsed || !DOM.parsedConfirmationCard) return;

  if (DOM.parsedProductInput) DOM.parsedProductInput.value = parsed.product;
  if (DOM.parsedQtyInput) DOM.parsedQtyInput.value = parsed.qty;
  if (DOM.parsedAmountInput) DOM.parsedAmountInput.value = parsed.amount > 0 ? parsed.amount : "";
  if (DOM.parsedPaymentMode) DOM.parsedPaymentMode.value = parsed.mode || "Cash";

  DOM.parsedConfirmationCard.removeAttribute("hidden");
  DOM.parsedConfirmationCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function hideParsedOrderCard() {
  if (DOM.parsedConfirmationCard) {
    DOM.parsedConfirmationCard.setAttribute("hidden", "true");
  }
}

function handleConfirmSale() {
  const isTe = appState.currentLang === "te";
  const product = DOM.parsedProductInput ? DOM.parsedProductInput.value.trim() : "";
  const qty = DOM.parsedQtyInput ? DOM.parsedQtyInput.value.trim() : "";
  const amount = DOM.parsedAmountInput ? parseFloat(DOM.parsedAmountInput.value) : 0;
  const mode = DOM.parsedPaymentMode ? DOM.parsedPaymentMode.value : "Cash";

  if (!product) {
    showToast(isTe ? "దయచేసి సరుకు పేరు నమోదు చేయండి" : "Please enter product name", "warning");
    if (DOM.parsedProductInput) DOM.parsedProductInput.focus();
    return;
  }

  if (isNaN(amount) || amount <= 0) {
    showToast(isTe ? "దయచేసి సరైన మొత్తం (₹) నమోదు చేయండి" : "Please enter valid amount (₹)", "warning");
    if (DOM.parsedAmountInput) DOM.parsedAmountInput.focus();
    return;
  }

  // Construct new sale transaction
  const newTxn = {
    id: `TXN-${100 + storeData.recentSales.length + 1}`,
    time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    itemsTe: `${product} (${qty})`.trim(),
    itemsEn: `${product} (${qty})`.trim(),
    mode: mode,
    amount: amount
  };

  // Prepend to storeData
  storeData.recentSales.unshift(newTxn);

  // Persist to localStorage (Requirement #8)
  saveSalesToStorage();

  // Update views and metrics (Requirement #9)
  renderDashboard();
  renderSales();
  updateDashboardSalesMetrics();

  // Reset UI
  hideParsedOrderCard();
  clearTranscript();
  if (DOM.manualCommandInput) DOM.manualCommandInput.value = "";

  showToast(
    isTe 
      ? `✓ అమ్మకం నమోదైంది: ${product} - ₹${amount} (${mode})` 
      : `✓ Sale recorded: ${product} - ₹${amount} (${mode})`,
    "success"
  );

  // Auto-close modal after brief visual confirmation
  setTimeout(() => {
    closeVoiceModal();
  }, 900);
}

function handleCancelSale() {
  hideParsedOrderCard();
  const isTe = appState.currentLang === "te";
  showToast(isTe ? "అమ్మకం నమోదు రద్దు చేయబడింది" : "Sale recording cancelled", "info");
}

function showVoiceError(title, message) {
  if (!DOM.voiceErrorBanner) return;
  if (DOM.voiceErrorTitle) DOM.voiceErrorTitle.textContent = title;
  if (DOM.voiceErrorMessage) DOM.voiceErrorMessage.textContent = message;
  DOM.voiceErrorBanner.removeAttribute("hidden");
}

function hideVoiceError() {
  if (DOM.voiceErrorBanner) {
    DOM.voiceErrorBanner.setAttribute("hidden", "true");
  }
}

// ============================================================================
// 12. WEB SPEECH API INTEGRATION (Requirements #1, #2, #3, #10)
// ============================================================================
function initWebSpeech() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  if (SpeechRecognition) {
    appState.speechSupported = true;
    appState.recognitionInstance = new SpeechRecognition();
    appState.recognitionInstance.continuous = false;
    appState.recognitionInstance.interimResults = true;

    // Speech Start
    appState.recognitionInstance.onstart = () => {
      appState.isListening = true;
      hideVoiceError();
      updateListeningUI(true);
    };

    // Speech Result (Requirements #2 & #3)
    appState.recognitionInstance.onresult = (event) => {
      let currentTranscript = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        currentTranscript += event.results[i][0].transcript;
      }
      setTranscript(currentTranscript);
    };

    // Speech Error Handling (Requirement #10)
    appState.recognitionInstance.onerror = (event) => {
      console.warn("Speech recognition error:", event.error);
      appState.isListening = false;
      updateListeningUI(false);

      const isTe = appState.currentLang === "te";

      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        showVoiceError(
          isTe ? "మైక్రోఫోన్ అనుమతి అవసరం (Permission Denied)" : "Microphone Permission Required",
          isTe 
            ? "బ్రౌజర్ అడ్రస్ బార్‌లోని సెట్టింగ్స్ లేదా మైక్ ఐకాన్ నొక్కి 'Allow' చేయండి. లేదా కింద ఉన్న మాన్యువల్ బాక్స్‌లో టైప్ చేయవచ్చు."
            : "Click the camera/microphone icon in your browser address bar and select 'Allow', or use manual text below."
        );
        DOM.voiceStatusText.textContent = isTe 
          ? "మైక్ అనుమతి లభించలేదు. దయచేసి అనుమతించండి." 
          : "Microphone access blocked. Please allow mic.";
      } else if (event.error === "no-speech") {
        DOM.voiceStatusText.textContent = isTe 
          ? "మాటలు వినిపించలేదు. మైక్ దగ్గరగా స్పష్టంగా మాట్లాడండి." 
          : "No speech detected. Please speak clearly into the mic.";
      } else if (event.error === "audio-capture") {
        showVoiceError(
          isTe ? "మైక్రోఫోన్ కనుగొనబడలేదు" : "No Microphone Found",
          isTe 
            ? "మీ పరికరం మైక్రోఫోన్ కనెక్ట్ అయిందో లేదో తనిఖీ చేయండి." 
            : "Please check your microphone connection and hardware settings."
        );
      } else {
        DOM.voiceStatusText.textContent = isTe
          ? `సమస్య తలెత్తింది (${event.error}). మళ్ళీ మాట్లాడండి.`
          : `Speech error (${event.error}). Please try again.`;
      }
    };

    // Speech End (Auto-Parse Command into Confirmation Card)
    appState.recognitionInstance.onend = () => {
      appState.isListening = false;
      updateListeningUI(false);

      if (appState.transcriptText && appState.transcriptText.trim()) {
        const parsed = parseSalesCommand(appState.transcriptText);
        if (parsed) {
          showParsedOrderCard(parsed);
          const isTe = appState.currentLang === "te";
          showToast(
            isTe ? "కమాండ్ గుర్తించబడింది. వివరాలు సరిచూసి ఖరారు చేయండి." : "Speech recognized. Review details below.",
            "info"
          );
        }
      }
    };
  } else {
    appState.speechSupported = false;
    console.warn("Web Speech API is not supported in this browser.");
  }
}

function openVoiceModal() {
  DOM.voiceModal.removeAttribute("hidden");
  DOM.floatingMicTrigger.classList.add("modal-open");
  hideVoiceError();

  const isTe = appState.currentLang === "te";
  DOM.voiceLangIndicator.textContent = isTe ? "భాష: తెలుగు (te-IN)" : "Language: English (en-IN)";

  if (!appState.speechSupported) {
    showVoiceError(
      isTe ? "Web Speech API సపోర్ట్ లేదు" : "Web Speech API Unsupported",
      isTe 
        ? "మీ బ్రౌజర్‌లో మైక్ సదుపాయం లేదు. దయచేసి Google Chrome లేదా Edge వాడండి. మీరు కింద ఉన్న మాన్యువల్ బాక్స్‌లో కూడా టైప్ చేయవచ్చు."
        : "Web Speech API is unavailable in this browser. Please use Chrome or Edge, or use manual text below."
    );
    DOM.voiceStatusText.textContent = isTe
      ? "గమనిక: Google Chrome వాడండి లేదా కింద ఉన్న మాన్యువల్ బాక్స్ ఉపయోగించండి."
      : "Notice: Please use Chrome or use the manual text box below.";
  } else {
    DOM.voiceStatusText.textContent = isTe
      ? "మైక్ సిద్ధంగా ఉంది. 'మైక్ ఆన్ చేయండి' నొక్కి మాట్లాడండి."
      : "Microphone ready. Tap 'Turn On Mic' below to speak.";
  }
}

function closeVoiceModal() {
  stopListening();
  DOM.voiceModal.setAttribute("hidden", "true");
  DOM.floatingMicTrigger.classList.remove("modal-open");
  hideVoiceError();
}

function toggleListening() {
  const isTe = appState.currentLang === "te";

  if (!appState.speechSupported) {
    showVoiceError(
      isTe ? "Web Speech API సపోర్ట్ లేదు" : "Web Speech API Unsupported",
      isTe 
        ? "ఈ బ్రౌజర్‌లో మైక్ సదుపాయం లేదు. దయచేసి Google Chrome వాడండి." 
        : "Speech recognition unavailable in this browser. Please use Google Chrome."
    );
    showToast(isTe ? "బ్రౌజర్‌లో మైక్ సదుపాయం లభించలేదు" : "Speech recognition unavailable", "error");
    return;
  }

  if (appState.isListening) {
    stopListening();
  } else {
    startListening();
  }
}

function startListening() {
  if (!appState.recognitionInstance) return;

  try {
    // Set dynamic language: te-IN for Telugu, en-IN for English (Requirement #2)
    appState.recognitionInstance.lang = appState.currentLang === "te" ? "te-IN" : "en-IN";
    appState.recognitionInstance.start();
  } catch (err) {
    console.warn("Recognition start error:", err);
  }
}

function stopListening() {
  if (appState.recognitionInstance && appState.isListening) {
    try {
      appState.recognitionInstance.stop();
    } catch (e) {
      console.warn("Stop error:", e);
    }
  }
  appState.isListening = false;
  updateListeningUI(false);
}

function updateListeningUI(isListening) {
  const isTe = appState.currentLang === "te";

  if (isListening) {
    DOM.voiceVisualizer.classList.add("active");
    DOM.btnToggleRecording.classList.add("recording");
    DOM.floatingMicTrigger.classList.add("listening");

    DOM.btnToggleRecordingText.textContent = isTe ? "ఆపండి (Stop)" : "Stop Listening";
    DOM.voiceStatusText.textContent = isTe 
      ? "వింటున్నాను... మాట్లాడండి (Listening in Telugu...)" 
      : "Listening... Please speak (en-IN)";
  } else {
    DOM.voiceVisualizer.classList.remove("active");
    DOM.btnToggleRecording.classList.remove("recording");
    DOM.floatingMicTrigger.classList.remove("listening");

    DOM.btnToggleRecordingText.textContent = isTe ? "మైక్ ఆన్ చేయండి (Start)" : "Turn On Mic (Start)";
    if (appState.speechSupported && DOM.voiceTranscriptOutput.textContent.trim()) {
      DOM.voiceStatusText.textContent = isTe 
        ? "మాటలు రికార్డ్ చేయబడ్డాయి. వివరాలు సరిచూడండి." 
        : "Speech captured. Review extracted details below.";
    }
  }
}

function setTranscript(text) {
  appState.transcriptText = text;
  DOM.voiceTranscriptOutput.textContent = text;
  DOM.voiceTranscriptOutput.style.color = "var(--text-main)";
}

function clearTranscript() {
  appState.transcriptText = "";
  const isTe = appState.currentLang === "te";
  DOM.voiceTranscriptOutput.textContent = isTe 
    ? "(ఇక్కడ మీ మాటలు అక్షరాల రూపంలో కనిపిస్తాయి...)" 
    : "(Your spoken words will appear here in real time...)";
  DOM.voiceTranscriptOutput.style.color = "var(--text-light)";
  DOM.voiceStatusText.textContent = isTe ? "క్లియర్ చేయబడింది." : "Cleared.";
  hideParsedOrderCard();
}

function simulateTestCommand() {
  const text = appState.transcriptText.trim();
  const isTe = appState.currentLang === "te";

  if (!text) {
    showToast(isTe ? "దయచేసి ముందుగా మాట్లాడండి లేదా శాంపిల్ ఎంచుకోండి" : "Please speak first or pick a sample command", "warning");
    return;
  }

  const parsed = parseSalesCommand(text);
  if (parsed) {
    showParsedOrderCard(parsed);
    showToast(isTe ? "కమాండ్ ప్రాసెస్ చేయబడింది. వివరాలు సరిచూడండి." : "Command parsed. Review details below.", "success");
  }
}

// ============================================================================
// 13. INTERACTION HANDLERS & TOAST NOTIFICATIONS
// ============================================================================
function showToast(message, type = "info") {
  if (!DOM.toastContainer) return;

  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;

  const icon = type === "success" ? "✓" : type === "warning" ? "⚠️" : type === "error" ? "✕" : "ℹ️";
  toast.innerHTML = `<span>${icon}</span> <span>${message}</span>`;

  DOM.toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateY(-10px)";
    toast.style.transition = "all 0.3s ease";
    setTimeout(() => toast.remove(), 300);
  }, 3200);
}

// ============================================================================
// 14. CUSTOMER, UDHAAR & REPAYMENT CONTROLLERS (Requirements #1 - #10)
// ============================================================================
window.openCustomerModal = function(activeTab = "new-cust", selectedCustId = null) {
  if (!DOM.customerModal) return;
  DOM.customerModal.removeAttribute("hidden");
  switchCustomerModalTab(activeTab);
  populateUdhaarCustomerDropdown(selectedCustId);

  if (DOM.udhaarDate) {
    DOM.udhaarDate.value = new Date().toISOString().split("T")[0];
  }

  if (activeTab === "new-cust" && DOM.regCustName) {
    DOM.regCustName.focus();
  }
};

window.closeCustomerModal = function() {
  if (DOM.customerModal) {
    DOM.customerModal.setAttribute("hidden", "true");
  }
  if (DOM.formRegisterCustomer) DOM.formRegisterCustomer.reset();
  if (DOM.formAddUdhaar) DOM.formAddUdhaar.reset();
};

window.switchCustomerModalTab = function(tab) {
  if (tab === "new-cust") {
    if (DOM.tabBtnNewCust) DOM.tabBtnNewCust.classList.add("active");
    if (DOM.tabBtnNewUdhaar) DOM.tabBtnNewUdhaar.classList.remove("active");
    if (DOM.formRegisterCustomer) DOM.formRegisterCustomer.removeAttribute("hidden");
    if (DOM.formAddUdhaar) DOM.formAddUdhaar.setAttribute("hidden", "true");
  } else {
    if (DOM.tabBtnNewCust) DOM.tabBtnNewCust.classList.remove("active");
    if (DOM.tabBtnNewUdhaar) DOM.tabBtnNewUdhaar.classList.add("active");
    if (DOM.formRegisterCustomer) DOM.formRegisterCustomer.setAttribute("hidden", "true");
    if (DOM.formAddUdhaar) DOM.formAddUdhaar.removeAttribute("hidden");
    populateUdhaarCustomerDropdown();
  }
};

function populateUdhaarCustomerDropdown(selectedId = null) {
  if (!DOM.udhaarSelectCustomer) return;
  const isTe = appState.currentLang === "te";

  if (storeData.customers.length === 0) {
    DOM.udhaarSelectCustomer.innerHTML = `
      <option value="">${isTe ? "-- ముందుగా కస్టమర్‌ను నమోదు చేయండి --" : "-- Please register a customer first --"}</option>
    `;
    return;
  }

  DOM.udhaarSelectCustomer.innerHTML = storeData.customers.map(c => `
    <option value="${c.id}" ${String(c.id) === String(selectedId) ? "selected" : ""}>
      ${c.name} (${c.phone}) - ${isTe ? "బాకీ" : "Due"}: ₹${c.due}
    </option>
  `).join("");
}

function handleRegisterCustomer(e) {
  if (e) e.preventDefault();
  const isTe = appState.currentLang === "te";

  const name = DOM.regCustName ? DOM.regCustName.value.trim() : "";
  const phone = DOM.regCustPhone ? DOM.regCustPhone.value.trim().replace(/\D/g, "") : "";
  const initialDue = DOM.regCustInitialDue ? Math.max(0, parseFloat(DOM.regCustInitialDue.value) || 0) : 0;

  if (!name) {
    showToast(isTe ? "దయచేసి కస్టమర్ పేరు నమోదు చేయండి" : "Please enter customer name", "warning");
    if (DOM.regCustName) DOM.regCustName.focus();
    return;
  }

  if (phone.length < 10) {
    showToast(isTe ? "దయచేసి సరైన 10 అంకెల ఫోన్ నెంబర్ నమోదు చేయండి" : "Please enter valid 10-digit phone number", "warning");
    if (DOM.regCustPhone) DOM.regCustPhone.focus();
    return;
  }

  // Duplicate Check
  const duplicate = storeData.customers.find(c => c.phone.replace(/\D/g, "") === phone);
  if (duplicate) {
    showToast(
      isTe ? `ఈ ఫోన్ నెంబర్‌తో (${duplicate.name}) ఇప్పటికే నమోదై ఉన్నారు.` : `Customer already registered with this phone (${duplicate.name}).`,
      "warning"
    );
    return;
  }

  const todayStr = new Date().toISOString().split("T")[0];
  const newId = `CUST-${Date.now()}`;
  const history = [];

  if (initialDue > 0) {
    history.push({
      id: `TXN-INIT-${Date.now()}`,
      date: todayStr,
      type: "debt",
      amount: initialDue,
      desc: isTe ? "ప్రారంభ పాత బాకీ (Initial Balance)" : "Initial Pending Balance"
    });
  }

  const newCustomer = {
    id: newId,
    name: name,
    phone: phone.replace(/(\d{5})(\d{5})/, "$1 $2"),
    due: initialDue,
    daysOverdue: 0,
    history: history
  };

  storeData.customers.unshift(newCustomer);
  saveCustomersToStorage();
  renderCustomers();
  closeCustomerModal();

  showToast(
    isTe 
      ? `✓ కొత్త కస్టమర్ '${name}' విజయవంతంగా చేర్చబడ్డారు!` 
      : `✓ New customer '${name}' registered successfully!`,
    "success"
  );
}

function handleAddUdhaar(e) {
  if (e) e.preventDefault();
  const isTe = appState.currentLang === "te";

  const customerId = DOM.udhaarSelectCustomer ? DOM.udhaarSelectCustomer.value : null;
  const amount = DOM.udhaarAmount ? parseFloat(DOM.udhaarAmount.value) : 0;
  const date = DOM.udhaarDate ? DOM.udhaarDate.value : new Date().toISOString().split("T")[0];
  const itemsDesc = DOM.udhaarItemsDesc ? DOM.udhaarItemsDesc.value.trim() : "";

  if (!customerId) {
    showToast(isTe ? "దయచేసి కస్టమర్‌ను ఎంచుకోండి" : "Please select a customer", "warning");
    return;
  }

  if (isNaN(amount) || amount <= 0) {
    showToast(isTe ? "దయచేసి సరైన ఉధార్ మొత్తం (₹) నమోదు చేయండి" : "Please enter a valid credit amount", "warning");
    if (DOM.udhaarAmount) DOM.udhaarAmount.focus();
    return;
  }

  const customer = storeData.customers.find(c => String(c.id) === String(customerId));
  if (!customer) {
    showToast(isTe ? "కస్టమర్ ఖాతా కనుగొనబడలేదు" : "Customer not found", "error");
    return;
  }

  const newTransaction = {
    id: `TXN-D-${Date.now()}`,
    date: date,
    type: "debt",
    amount: amount,
    desc: itemsDesc || (isTe ? "ఉధార్ సరుకులు" : "Credit groceries")
  };

  if (!Array.isArray(customer.history)) customer.history = [];
  customer.history.push(newTransaction);
  calculateCustomerDue(customer);
  customer.daysOverdue = 1;

  saveCustomersToStorage();
  renderCustomers();
  closeCustomerModal();

  showToast(
    isTe 
      ? `✓ ${customer.name} ఖాతాలో ₹${amount} ఉధార్ నమోదైంది. ప్రస్తుత బాకీ: ₹${customer.due}` 
      : `✓ Recorded credit ₹${amount} for ${customer.name}. New Due: ₹${customer.due}`,
    "success"
  );
}

// Repayment Dialog Handlers
window.openRepaymentModal = function(customerId) {
  const customer = storeData.customers.find(c => String(c.id) === String(customerId));
  if (!customer) return;

  const isTe = appState.currentLang === "te";

  if (DOM.repayCustId) DOM.repayCustId.value = customer.id;
  if (DOM.repayCustNameDisp) DOM.repayCustNameDisp.textContent = customer.name;
  if (DOM.repayCustPhoneDisp) DOM.repayCustPhoneDisp.textContent = `📞 ${customer.phone}`;
  if (DOM.repayCustDueDisp) DOM.repayCustDueDisp.textContent = `₹${customer.due.toLocaleString('en-IN')}`;

  if (DOM.repayAmount) {
    DOM.repayAmount.value = "";
    DOM.repayAmount.max = customer.due;
    DOM.repayAmount.placeholder = isTe ? `గరిష్టంగా ₹${customer.due}` : `Max ₹${customer.due}`;
  }

  if (DOM.repayDate) {
    DOM.repayDate.value = new Date().toISOString().split("T")[0];
  }

  if (DOM.repayNote) {
    DOM.repayNote.value = "";
  }

  if (DOM.repaymentModal) {
    DOM.repaymentModal.removeAttribute("hidden");
  }
};

window.closeRepaymentModal = function() {
  if (DOM.repaymentModal) {
    DOM.repaymentModal.setAttribute("hidden", "true");
  }
  if (DOM.formRecordRepayment) DOM.formRecordRepayment.reset();
};

function handleRecordRepayment(e) {
  if (e) e.preventDefault();
  const isTe = appState.currentLang === "te";

  const customerId = DOM.repayCustId ? DOM.repayCustId.value : null;
  const amount = DOM.repayAmount ? parseFloat(DOM.repayAmount.value) : 0;
  const paymentMode = DOM.repayPaymentMode ? DOM.repayPaymentMode.value : "Cash";
  const date = DOM.repayDate ? DOM.repayDate.value : new Date().toISOString().split("T")[0];
  const note = DOM.repayNote ? DOM.repayNote.value.trim() : "";

  if (!customerId) return;

  const customer = storeData.customers.find(c => String(c.id) === String(customerId));
  if (!customer) {
    showToast(isTe ? "కస్టమర్ ఖాతా కనుగొనబడలేదు" : "Customer not found", "error");
    return;
  }

  if (isNaN(amount) || amount <= 0) {
    showToast(isTe ? "దయచేసి చెల్లించిన సరైన మొత్తం నమోదు చేయండి" : "Please enter a valid repayment amount", "warning");
    if (DOM.repayAmount) DOM.repayAmount.focus();
    return;
  }

  if (amount > customer.due) {
    showToast(
      isTe 
        ? `చెల్లింపు మొత్తం (₹${amount}) మిగిలిన బాకీ (₹${customer.due}) కంటే ఎక్కువగా ఉండకూడదు` 
        : `Repayment amount (₹${amount}) cannot exceed pending due (₹${customer.due})`,
      "warning"
    );
    if (DOM.repayAmount) DOM.repayAmount.focus();
    return;
  }

  const newRepayment = {
    id: `TXN-P-${Date.now()}`,
    date: date,
    type: "payment",
    amount: amount,
    desc: note || (isTe ? `${paymentMode} ద్వారా బాకీ చెల్లింపు` : `Repayment via ${paymentMode}`),
    mode: paymentMode
  };

  if (!Array.isArray(customer.history)) customer.history = [];
  customer.history.push(newRepayment);
  calculateCustomerDue(customer);

  if (customer.due === 0) {
    customer.daysOverdue = 0;
  }

  saveCustomersToStorage();
  renderCustomers();
  closeRepaymentModal();

  showToast(
    isTe 
      ? `✓ ${customer.name} నుండి ₹${amount} (${paymentMode}) వసూలైంది! మిగిలిన బాకీ: ₹${customer.due}` 
      : `✓ Received ₹${amount} (${paymentMode}) from ${customer.name}! Remaining Due: ₹${customer.due}`,
    "success"
  );
}

// Khata Ledger History Handlers
window.openCustomerHistoryModal = function(customerId) {
  const customer = storeData.customers.find(c => String(c.id) === String(customerId));
  if (!customer) return;

  const isTe = appState.currentLang === "te";

  if (DOM.historyCustTitle) {
    DOM.historyCustTitle.textContent = `${customer.name} - ${isTe ? "లావాదేవీల ఖాతా" : "Khata Ledger"}`;
  }
  if (DOM.historyCurrentBalance) {
    DOM.historyCurrentBalance.textContent = `₹${customer.due.toLocaleString('en-IN')}`;
    DOM.historyCurrentBalance.style.color = customer.due > 0 ? "var(--danger)" : "var(--success)";
  }
  if (DOM.historyCustPhoneBadge) {
    DOM.historyCustPhoneBadge.textContent = `📞 ${customer.phone}`;
  }

  if (DOM.customerHistoryTbody) {
    const history = Array.isArray(customer.history) ? [...customer.history].reverse() : [];
    if (history.length === 0) {
      DOM.customerHistoryTbody.innerHTML = `
        <tr>
          <td colspan="4" style="text-align: center; padding: 2rem; color: var(--text-muted);">
            ${isTe ? "ఖాతాలో ఎటువంటి లావాదేవీలు లేవు" : "No khata transactions on record"}
          </td>
        </tr>
      `;
    } else {
      DOM.customerHistoryTbody.innerHTML = history.map(h => `
        <tr>
          <td><strong>${h.date}</strong></td>
          <td>
            <span class="${h.type === 'debt' ? 'history-badge-debt' : 'history-badge-payment'}">
              ${h.type === 'debt' ? (isTe ? "ఉధార్ (Credit)" : "Credit (+)") : (isTe ? "వసూలు (Payment)" : "Payment (-)")}
            </span>
          </td>
          <td>${h.desc || "-"}</td>
          <td class="text-right">
            <strong style="color: ${h.type === 'debt' ? 'var(--danger)' : 'var(--success)'};">
              ${h.type === 'debt' ? '+' : '-'}₹${h.amount.toLocaleString('en-IN')}
            </strong>
          </td>
        </tr>
      `).join("");
    }
  }

  if (DOM.customerHistoryModal) {
    DOM.customerHistoryModal.removeAttribute("hidden");
  }
};

window.closeCustomerHistoryModal = function() {
  if (DOM.customerHistoryModal) {
    DOM.customerHistoryModal.setAttribute("hidden", "true");
  }
};

window.handleSendWhatsAppReminder = function(name, phone, amount) {
  const isTe = appState.currentLang === "te";
  const msg = isTe 
    ? `నమస్కారం ${name} గారు, శ్రీ లక్ష్మి కిరాణా స్టోర్ వద్ద మీ పాత బాకీ ₹${amount} ఉంది. దయచేసి UPI లేదా నగదు ద్వారా చెల్లించగలరు.`
    : `Hello ${name}, your pending balance at Sri Lakshmi Kirana is ₹${amount}. Please pay via UPI or cash.`;

  const waUrl = `https://wa.me/91${phone.replace(/\D/g, "")}?text=${encodeURIComponent(msg)}`;
  
  showToast(isTe ? `${name}కు వాట్సాప్ రిమైండర్ సిద్ధం చేయబడింది.` : `WhatsApp reminder prepared for ${name}.`, "info");
  window.open(waUrl, "_blank");
};

window.handleReorderClick = function(itemName) {
  const isTe = appState.currentLang === "te";
  showToast(
    isTe ? `${itemName} కోసం హోల్‌సేలర్ ఆర్డర్ లిస్ట్‌కు చేర్చబడింది.` : `${itemName} added to wholesaler reorder list.`,
    "info"
  );
};

// ============================================================================
// 15. ATTACH EVENT LISTENERS
// ============================================================================
function attachEventListeners() {
  // Language Switchers
  DOM.btnLangTe.addEventListener("click", () => applyLanguage("te"));
  DOM.btnLangEn.addEventListener("click", () => applyLanguage("en"));

  // Navigation Links
  DOM.navItems.forEach(item => {
    item.addEventListener("click", () => {
      const tab = item.getAttribute("data-tab");
      if (tab) switchTab(tab);
    });
  });

  // Target links inside cards (e.g. "View All ->")
  document.querySelectorAll("[data-tab-target]").forEach(btn => {
    btn.addEventListener("click", () => {
      const tab = btn.getAttribute("data-tab-target");
      if (tab) switchTab(tab);
    });
  });

  // Voice Mic Openers
  DOM.headerMicTrigger.addEventListener("click", openVoiceModal);
  DOM.floatingMicTrigger.addEventListener("click", openVoiceModal);
  if (DOM.dashboardHeroMicBtn) {
    DOM.dashboardHeroMicBtn.addEventListener("click", () => {
      openVoiceModal();
      startListening();
    });
  }

  // Voice Modal Controls
  DOM.btnCloseVoiceModal.addEventListener("click", closeVoiceModal);
  DOM.btnToggleRecording.addEventListener("click", toggleListening);
  DOM.btnClearTranscript.addEventListener("click", clearTranscript);
  DOM.btnSimulateCommand.addEventListener("click", simulateTestCommand);

  // Manual Text Input Fallback (Requirement #4)
  if (DOM.btnParseManual) {
    DOM.btnParseManual.addEventListener("click", () => {
      const val = DOM.manualCommandInput ? DOM.manualCommandInput.value.trim() : "";
      if (!val) {
        showToast(appState.currentLang === "te" ? "దయచేసి కమాండ్ టైప్ చేయండి" : "Please type a command", "warning");
        return;
      }
      setTranscript(val);
      const parsed = parseSalesCommand(val);
      if (parsed) {
        showParsedOrderCard(parsed);
        showToast(appState.currentLang === "te" ? "కమాండ్ ప్రాసెస్ చేయబడింది. వివరాలు సరిచూడండి." : "Command parsed. Review details.", "info");
      }
    });
  }

  if (DOM.manualCommandInput) {
    DOM.manualCommandInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        DOM.btnParseManual.click();
      }
    });
  }

  // Confirmation Card Buttons (Requirement #5)
  if (DOM.btnConfirmSale) DOM.btnConfirmSale.addEventListener("click", handleConfirmSale);
  if (DOM.btnCancelSale) DOM.btnCancelSale.addEventListener("click", handleCancelSale);
  if (DOM.btnDismissParsed) DOM.btnDismissParsed.addEventListener("click", hideParsedOrderCard);
  if (DOM.btnDismissError) DOM.btnDismissError.addEventListener("click", hideVoiceError);

  // Close modal when backdrop is clicked
  DOM.voiceModal.addEventListener("click", (e) => {
    if (e.target === DOM.voiceModal) closeVoiceModal();
  });

  // Search & Filters - Sales
  if (DOM.salesSearchInput) {
    DOM.salesSearchInput.addEventListener("input", (e) => {
      const activeFilter = DOM.salesFilterChips.querySelector(".filter-chip.active");
      const mode = activeFilter ? activeFilter.getAttribute("data-filter") : "all";
      renderSales(mode, e.target.value);
    });
  }

  if (DOM.salesFilterChips) {
    DOM.salesFilterChips.querySelectorAll(".filter-chip").forEach(chip => {
      chip.addEventListener("click", () => {
        DOM.salesFilterChips.querySelectorAll(".filter-chip").forEach(c => c.classList.remove("active"));
        chip.classList.add("active");
        const mode = chip.getAttribute("data-filter");
        const query = DOM.salesSearchInput ? DOM.salesSearchInput.value : "";
        renderSales(mode, query);
      });
    });
  }

  // Customer Management Header Triggers
  if (DOM.btnOpenRegisterCustomer) {
    DOM.btnOpenRegisterCustomer.addEventListener("click", () => {
      openCustomerModal("new-cust");
    });
  }

  if (DOM.btnAddCustomerUdhaar) {
    DOM.btnAddCustomerUdhaar.addEventListener("click", () => {
      openCustomerModal("new-udhaar");
    });
  }

  // Customer Modal Tabs & Form Submits
  if (DOM.tabBtnNewCust) {
    DOM.tabBtnNewCust.addEventListener("click", () => switchCustomerModalTab("new-cust"));
  }
  if (DOM.tabBtnNewUdhaar) {
    DOM.tabBtnNewUdhaar.addEventListener("click", () => switchCustomerModalTab("new-udhaar"));
  }
  if (DOM.btnCloseCustomerModal) {
    DOM.btnCloseCustomerModal.addEventListener("click", closeCustomerModal);
  }
  if (DOM.btnCancelRegCust) {
    DOM.btnCancelRegCust.addEventListener("click", closeCustomerModal);
  }
  if (DOM.btnCancelAddUdhaar) {
    DOM.btnCancelAddUdhaar.addEventListener("click", closeCustomerModal);
  }
  if (DOM.formRegisterCustomer) {
    DOM.formRegisterCustomer.addEventListener("submit", handleRegisterCustomer);
  }
  if (DOM.formAddUdhaar) {
    DOM.formAddUdhaar.addEventListener("submit", handleAddUdhaar);
  }
  if (DOM.customerModal) {
    DOM.customerModal.addEventListener("click", (e) => {
      if (e.target === DOM.customerModal) closeCustomerModal();
    });
  }

  // Repayment Modal Events
  if (DOM.btnCloseRepaymentModal) {
    DOM.btnCloseRepaymentModal.addEventListener("click", closeRepaymentModal);
  }
  if (DOM.btnCancelRepayment) {
    DOM.btnCancelRepayment.addEventListener("click", closeRepaymentModal);
  }
  if (DOM.btnPayFullAmount) {
    DOM.btnPayFullAmount.addEventListener("click", () => {
      const custId = DOM.repayCustId ? DOM.repayCustId.value : null;
      if (custId) {
        const customer = storeData.customers.find(c => String(c.id) === String(custId));
        if (customer && DOM.repayAmount) {
          DOM.repayAmount.value = customer.due;
        }
      }
    });
  }
  if (DOM.formRecordRepayment) {
    DOM.formRecordRepayment.addEventListener("submit", handleRecordRepayment);
  }
  if (DOM.repaymentModal) {
    DOM.repaymentModal.addEventListener("click", (e) => {
      if (e.target === DOM.repaymentModal) closeRepaymentModal();
    });
  }

  // Customer Khata History Modal Events
  if (DOM.btnCloseHistoryModal) {
    DOM.btnCloseHistoryModal.addEventListener("click", closeCustomerHistoryModal);
  }
  if (DOM.btnCloseHistoryFooter) {
    DOM.btnCloseHistoryFooter.addEventListener("click", closeCustomerHistoryModal);
  }
  if (DOM.customerHistoryModal) {
    DOM.customerHistoryModal.addEventListener("click", (e) => {
      if (e.target === DOM.customerHistoryModal) closeCustomerHistoryModal();
    });
  }

  // Search - Customer
  if (DOM.customerSearchInput) {
    DOM.customerSearchInput.addEventListener("input", (e) => {
      renderCustomers(e.target.value);
    });
  }

  // Search & Filters - Inventory
  if (DOM.inventorySearchInput) {
    DOM.inventorySearchInput.addEventListener("input", (e) => {
      const activeFilter = DOM.inventoryFilterChips.querySelector(".filter-chip.active");
      const cat = activeFilter ? activeFilter.getAttribute("data-category") : "all";
      renderInventory(cat, e.target.value);
    });
  }

  if (DOM.inventoryFilterChips) {
    DOM.inventoryFilterChips.querySelectorAll(".filter-chip").forEach(chip => {
      chip.addEventListener("click", () => {
        DOM.inventoryFilterChips.querySelectorAll(".filter-chip").forEach(c => c.classList.remove("active"));
        chip.classList.add("active");
        const cat = chip.getAttribute("data-category");
        const query = DOM.inventorySearchInput ? DOM.inventorySearchInput.value : "";
        renderInventory(cat, query);
      });
    });
  }

  // Quick Action Buttons
  if (DOM.btnQuickSale) {
    DOM.btnQuickSale.addEventListener("click", () => {
      switchTab("sales");
      showToast(appState.currentLang === "te" ? "అమ్మకాల విభాగానికి మారారు" : "Switched to Sales view", "info");
    });
  }

  if (DOM.btnQuickUdhaar) {
    DOM.btnQuickUdhaar.addEventListener("click", () => {
      switchTab("customers");
      openCustomerModal("new-udhaar");
    });
  }

  if (DOM.btnQuickStock) {
    DOM.btnQuickStock.addEventListener("click", () => {
      switchTab("inventory");
      showToast(appState.currentLang === "te" ? "సరుకుల జాబితాకు మారారు" : "Switched to Inventory", "info");
    });
  }

  if (DOM.btnQuickReminder) {
    DOM.btnQuickReminder.addEventListener("click", () => {
      switchTab("customers");
      showToast(appState.currentLang === "te" ? "బాకీదారుల రిమైండర్ జాబితా తెరవబడింది" : "Customer reminder list opened", "info");
    });
  }

  // Dialog triggers
  if (DOM.btnAddSaleManual) {
    DOM.btnAddSaleManual.addEventListener("click", () => {
      openVoiceModal();
      showToast(appState.currentLang === "te" ? "వాయిస్ ద్వారా అమ్మకాన్ని సులభంగా రికార్డ్ చేయండి" : "Speak to record sale easily", "info");
    });
  }

  if (DOM.btnAddItemModal) {
    DOM.btnAddItemModal.addEventListener("click", () => {
      showToast(appState.currentLang === "te" ? "కొత్త సరుకు నమోదు ఫారం త్వరలో రానుంది" : "New stock item form coming soon", "info");
    });
  }
}


