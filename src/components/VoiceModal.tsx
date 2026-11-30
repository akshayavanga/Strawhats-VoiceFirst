import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Check,
  Mic,
  MicOff,
  Package,
  PackagePlus,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  Customer,
  InventoryItem,
  Language,
  ParsedVoiceCommand,
  PaymentMode,
} from '../types';
import { parseVoiceCommand } from '../utils/salesParser';
import { getProductDisplayName, getSpeechLocale, pickLang } from '../i18n/translations';

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<{ 0: { transcript: string } }>;
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface VoiceModalProps {
  isOpen: boolean;
  autoStart?: boolean;
  lang: Language;
  inventory: InventoryItem[];
  customers: Customer[];
  isListening: boolean;
  onListeningChange: (listening: boolean) => void;
  onClose: () => void;
  onConfirmSale: (payload: {
    inventoryItemId?: string;
    productName: string;
    quantitySold: number;
    unit: string;
    unitPrice: number;
    amount: number;
    date: string;
    mode: PaymentMode;
    customerId?: string;
  }) => { ok: boolean; error?: string };
  onRecordRepayment: (data: {
    customerId: string;
    amount: number;
    mode: PaymentMode;
    date: string;
    note: string;
  }) => { ok: boolean; error?: string };
  onOpenCustomerHistory: (customer: Customer) => void;
  onOpenRepaymentModal: (customer: Customer) => void;
  onOpenRestockModal: (item: InventoryItem) => void;
  onShowToast: (msg: string, type?: 'info' | 'success' | 'warning' | 'error') => void;
  t: (key: string) => string;
}

export const VoiceModal: React.FC<VoiceModalProps> = ({
  isOpen,
  autoStart,
  lang,
  inventory,
  customers,
  isListening,
  onListeningChange,
  onClose,
  onConfirmSale,
  onRecordRepayment,
  onOpenCustomerHistory,
  onOpenRepaymentModal,
  onOpenRestockModal,
  onShowToast,
  t,
}) => {
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const transcriptRef = useRef('');
  const loadParsedCommandRef = useRef<(rawText: string) => void>(() => {});
  const onListeningChangeRef = useRef(onListeningChange);
  const onShowToastRef = useRef(onShowToast);
  const tRef = useRef(t);
  const langRef = useRef<Language>(lang);

  const [speechSupported, setSpeechSupported] = useState(false);
  const [voiceReplyEnabled, setVoiceReplyEnabled] = useState(true);
  const [transcript, setTranscript] = useState('');
  const [manualInput, setManualInput] = useState('');
  const [errorBanner, setErrorBanner] = useState<{ title: string; body: string } | null>(null);

  // Parsed multi-intent state
  const [parsedResult, setParsedResult] = useState<ParsedVoiceCommand | null>(null);

  const submittingRef = useRef(false);

  // Editable Sale fields
  const [linkedItemId, setLinkedItemId] = useState<string>('');
  const [productName, setProductName] = useState('');
  const [qtyNumeric, setQtyNumeric] = useState('1');
  const [unit, setUnit] = useState('kg');
  const [unitPrice, setUnitPrice] = useState('');
  const [amount, setAmount] = useState('');
  const [saleDate, setSaleDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [mode, setMode] = useState<PaymentMode>('Cash');
  const [customerId, setCustomerId] = useState('');
  const [confirmError, setConfirmError] = useState('');

  // Editable Repayment fields
  const [repayCustId, setRepayCustId] = useState('');
  const [repayAmt, setRepayAmt] = useState('');
  const [repayMode, setRepayMode] = useState<PaymentMode>('Cash');

  const getProductLabel = (item: InventoryItem) => getProductDisplayName(item, lang);

  const speakResponse = (text: string) => {
    if (!voiceReplyEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = getSpeechLocale(lang);
      window.speechSynthesis.speak(utter);
    } catch {
      // Ignore synthesis errors
    }
  };

  useEffect(() => {
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechCtor = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechCtor) {
      setSpeechSupported(false);
      return;
    }

    setSpeechSupported(true);
    const rec = new SpeechCtor();
    rec.continuous = false;
    rec.interimResults = true;

    rec.onstart = () => {
      onListeningChangeRef.current(true);
      setErrorBanner(null);
    };

    rec.onresult = (event) => {
      let text = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        text += event.results[i][0].transcript;
      }
      transcriptRef.current = text;
      setTranscript(text);
    };

    rec.onerror = (event) => {
      onListeningChangeRef.current(false);
      const activeLang = langRef.current;
      const translate = tRef.current;
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setErrorBanner({
          title: translate('error_mic_title'),
          body: translate('error_mic_body'),
        });
      } else if (event.error === 'audio-capture') {
        setErrorBanner({
          title: pickLang(
            activeLang,
            'మైక్రోఫోన్ కనుగొనబడలేదు',
            'माइक्रोफ़ोन नहीं मिला',
            'No Microphone Detected'
          ),
          body: pickLang(
            activeLang,
            'మీ పరికరంలో మైక్రోఫోన్ సరిగ్గా కనెక్ట్ అయ్యిందో లేదో తనిఖీ చేసి, మళ్ళీ ప్రయత్నించండి.',
            'कृपया जांचें कि आपका माइक्रोफ़ोन ठीक से जुड़ा और चालू है, फिर पुनः प्रयास करें।',
            'Please check that your microphone is connected and enabled, then try again.'
          ),
        });
      } else if (event.error === 'network') {
        onShowToastRef.current(
          pickLang(
            activeLang,
            'వాయిస్ సేవకు ఇంటర్నెట్ కనెక్షన్ అందలేదు. టైప్ చేసి కమాండ్ వాడండి.',
            'वॉइस सेवा में नेटवर्क त्रुटि। आप नीचे मैन्युअल रूप से कमांड टाइप कर सकते हैं।',
            'Voice service network error. You can type the command manually below.'
          ),
          'warning'
        );
      } else if (event.error === 'no-speech') {
        onShowToastRef.current(
          pickLang(
            activeLang,
            'మాటలు వినిపించలేదు. మళ్ళీ ప్రయత్నించండి.',
            'कोई आवाज़ सुनाई नहीं दी। कृपया फिर से बोलें।',
            'No speech detected. Please try again.'
          ),
          'warning'
        );
      } else if (event.error !== 'aborted') {
        onShowToastRef.current(
          pickLang(
            activeLang,
            'వాయిస్ గుర్తింపులో లోపం. మళ్ళీ ప్రయత్నించండి.',
            'आवाज़ पहचानने में त्रुटि। कृपया पुनः प्रयास करें।',
            'Voice recognition error. Please try again.'
          ),
          'warning'
        );
      }
    };

    rec.onend = () => {
      onListeningChangeRef.current(false);
      if (transcriptRef.current.trim()) {
        loadParsedCommandRef.current(transcriptRef.current);
      }
    };

    recognitionRef.current = rec;

    return () => {
      try {
        rec.stop();
      } catch {
        // Ignore cleanup stop errors
      }
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    submittingRef.current = false;
    setErrorBanner(null);
    setConfirmError('');
    if (autoStart && speechSupported && recognitionRef.current && !isListening) {
      startListening();
    }
  }, [isOpen, autoStart, speechSupported]);

  const startListening = () => {
    if (!speechSupported || !recognitionRef.current) {
      setErrorBanner({
        title: t('error_mic_title'),
        body: t('error_mic_body'),
      });
      return;
    }
    try {
      transcriptRef.current = '';
      setTranscript('');
      setParsedResult(null);
      setErrorBanner(null);
      recognitionRef.current.lang = getSpeechLocale(lang);
      recognitionRef.current.start();
    } catch {
      // Ignore if already started
    }
  };

  const stopListening = () => {
    if (recognitionRef.current && isListening) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore
      }
    }
    onListeningChange(false);
  };

  const loadParsedCommand = (rawText: string) => {
    const parsed = parseVoiceCommand(rawText, inventory, customers, lang);
    if (!parsed) return;
    setParsedResult(parsed);
    setConfirmError('');
    submittingRef.current = false;

    if (parsed.intent === 'sale') {
      setLinkedItemId(parsed.matchedItemId || '__custom__');
      setProductName(parsed.product);
      setQtyNumeric(String(parsed.qtyNumeric));
      setUnit(parsed.unit);
      setUnitPrice(parsed.unitPrice > 0 ? String(parsed.unitPrice) : '');
      setAmount(parsed.amount > 0 ? String(parsed.amount) : '');
      setSaleDate(new Date().toISOString().split('T')[0]);
      setMode(parsed.mode);
      setCustomerId(parsed.matchedCustomerId || '');
    } else if (parsed.intent === 'repayment') {
      const cust = parsed.matchedCustomer || customers.find((c) => c.due > 0) || customers[0];
      setRepayCustId(cust?.id || '');
      setRepayAmt(parsed.amount > 0 ? String(parsed.amount) : '');
      setRepayMode(parsed.mode);
    } else if (parsed.intent === 'balance_query') {
      if (parsed.matchedCustomer) {
        const c = parsed.matchedCustomer;
        speakResponse(
          pickLang(
            lang,
            `${c.name} బాకీ ${c.due} రూపాయలు ఉంది.`,
            `${c.name} का बाकी ${c.due} रुपये है।`,
            `${c.name} has a pending due of ${c.due} rupees.`
          )
        );
      }
    } else if (parsed.intent === 'stock_query') {
      if (parsed.matchedItem) {
        const item = parsed.matchedItem;
        const itemName = getProductLabel(item);
        speakResponse(
          pickLang(
            lang,
            `${itemName} స్టాక్ ${item.qty} ${item.unit} ఉంది.`,
            `${itemName} का स्टॉक ${item.qty} ${item.unit} उपलब्ध है।`,
            `${itemName} has ${item.qty} ${item.unit} in stock.`
          )
        );
      }
    }
  };

  loadParsedCommandRef.current = loadParsedCommand;
  onListeningChangeRef.current = onListeningChange;
  onShowToastRef.current = onShowToast;
  tRef.current = t;
  langRef.current = lang;

  const recalculateVoiceAmount = (qtyStr: string, rateStr: string) => {
    const q = Number(qtyStr);
    const r = Number(rateStr);
    if (Number.isFinite(q) && q > 0 && Number.isFinite(r) && r > 0) {
      setAmount(String(Math.round(q * r * 100) / 100));
    }
  };

  const handleLinkedItemChange = (newId: string) => {
    setLinkedItemId(newId);
    setConfirmError('');
    if (newId === '__custom__') return;
    const found = inventory.find((i) => i.id === newId);
    if (found) {
      setProductName(getProductLabel(found));
      setUnit(found.unit);
      const rateStr = String(found.price);
      setUnitPrice(rateStr);
      recalculateVoiceAmount(qtyNumeric, rateStr);
    }
  };

  const handleConfirmSale = () => {
    if (submittingRef.current) return;
    setConfirmError('');
    const qtyVal = Number(qtyNumeric);
    const rateVal = Number(unitPrice);
    const amtVal = Number(amount);
    const linkedItem =
      linkedItemId && linkedItemId !== '__custom__'
        ? inventory.find((i) => i.id === linkedItemId)
        : undefined;

    if (!linkedItem && productName.trim().length < 2) {
      setConfirmError(
        pickLang(
          lang,
          'సరుకు పేరు నమోదు చేయండి.',
          'कृपया सामान का नाम दर्ज करें।',
          'Please enter product name.'
        )
      );
      return;
    }
    if (!Number.isFinite(qtyVal) || qtyVal <= 0) {
      setConfirmError(
        pickLang(
          lang,
          'పరిమాణం 0 కంటే ఎక్కువగా ఉండాలి.',
          'मात्रा 0 से अधिक होनी चाहिए।',
          'Quantity must be greater than 0.'
        )
      );
      return;
    }
    if (linkedItem && qtyVal > linkedItem.qty) {
      setConfirmError(
        pickLang(
          lang,
          `స్టాక్ సరిపోదు! అందుబాటులో ఉన్నది: ${linkedItem.qty} ${linkedItem.unit}`,
          `स्टॉक पर्याप्त नहीं है! केवल ${linkedItem.qty} ${linkedItem.unit} उपलब्ध है।`,
          `Insufficient stock! Only ${linkedItem.qty} ${linkedItem.unit} available.`
        )
      );
      return;
    }
    if (!Number.isFinite(rateVal) || rateVal <= 0) {
      setConfirmError(
        pickLang(
          lang,
          'యూనిట్ ధర (₹) 0 కంటే ఎక్కువగా ఉండాలి.',
          'इकाई मूल्य (₹) 0 से अधिक होना चाहिए।',
          'Unit price must be greater than 0.'
        )
      );
      return;
    }
    if (!Number.isFinite(amtVal) || amtVal <= 0) {
      setConfirmError(
        pickLang(
          lang,
          'మొత్తం (₹) 0 కంటే ఎక్కువగా ఉండాలి.',
          'राशि (₹) 0 से अधिक होनी चाहिए।',
          'Amount must be greater than 0.'
        )
      );
      return;
    }
    if (!saleDate || !/^\d{4}-\d{2}-\d{2}$/.test(saleDate)) {
      setConfirmError(
        pickLang(
          lang,
          'దయచేసి సరైన తేదీని ఎంచుకోండి.',
          'कृपया एक मान्य तारीख चुनें।',
          'Please select a valid date.'
        )
      );
      return;
    }

    submittingRef.current = true;
    const res = onConfirmSale({
      inventoryItemId: linkedItem?.id,
      productName: linkedItem ? getProductLabel(linkedItem) : productName.trim(),
      quantitySold: Math.round(qtyVal * 100) / 100,
      unit: linkedItem ? linkedItem.unit : unit.trim() || 'unit',
      unitPrice: Math.round(rateVal * 100) / 100,
      amount: Math.round(amtVal * 100) / 100,
      date: saleDate,
      mode,
      customerId: mode === 'Udhaar' && customerId ? customerId : undefined,
    });

    if (!res.ok) {
      submittingRef.current = false;
      setConfirmError(
        res.error ||
          pickLang(
            lang,
            'అమ్మకం నిర్ధారించబడలేదు.',
            'बिक्री की पुष्टि नहीं हो सकी।',
            'Could not confirm sale.'
          )
      );
      return;
    }

    speakResponse(
      pickLang(
        lang,
        `అమ్మకం నమోదైంది. ${amtVal} రూపాయలు.`,
        `बिक्री दर्ज हुई। ${amtVal} रुपये।`,
        `Sale confirmed for ${amtVal} rupees.`
      )
    );

    submittingRef.current = false;
    setParsedResult(null);
    setTranscript('');
    transcriptRef.current = '';
    setManualInput('');
    onClose();
  };

  const handleConfirmRepayment = () => {
    setConfirmError('');
    const cust = customers.find((c) => c.id === repayCustId);
    const amt = Number(repayAmt);
    if (!cust) {
      setConfirmError(
        pickLang(lang, 'కస్టమర్‌ను ఎంచుకోండి.', 'कृपया ग्राहक चुनें।', 'Please select a customer.')
      );
      return;
    }
    if (!Number.isFinite(amt) || amt <= 0) {
      setConfirmError(
        pickLang(lang, 'సరైన మొత్తం నమోదు చేయండి.', '0 से अधिक मान्य राशि दर्ज करें।', 'Enter valid amount > 0.')
      );
      return;
    }
    if (amt > cust.due) {
      setConfirmError(
        pickLang(
          lang,
          `చెల్లింపు బాకీ (₹${cust.due}) కంటే ఎక్కువ ఉండకూడదు.`,
          `राशि शेष बकाया (₹${cust.due}) से अधिक नहीं हो सकती।`,
          `Amount cannot exceed balance due (₹${cust.due}).`
        )
      );
      return;
    }
    const res = onRecordRepayment({
      customerId: cust.id,
      amount: Math.round(amt * 100) / 100,
      mode: repayMode,
      date: new Date().toISOString().split('T')[0],
      note: pickLang(
        lang,
        'వాయిస్ ద్వారా వసూలు',
        'वॉइस असिस्टेंट द्वारा दर्ज',
        'Recorded via voice assistant'
      ),
    });
    if (!res.ok) {
      setConfirmError(
        res.error ||
          pickLang(
            lang,
            'చెల్లింపు నమోదు కాలేదు.',
            'भुगतान दर्ज नहीं हो सका।',
            'Could not record repayment.'
          )
      );
      return;
    }
    speakResponse(
      pickLang(
        lang,
        `${cust.name} నుండి ${amt} రూపాయలు వసూలైంది.`,
        `${cust.name} से ${amt} रुपये प्राप्त हुए।`,
        `Collected ${amt} rupees from ${cust.name}.`
      )
    );
    setParsedResult(null);
    setTranscript('');
    transcriptRef.current = '';
    setManualInput('');
    onClose();
  };

  const handleClose = () => {
    stopListening();
    onClose();
  };

  if (!isOpen) return null;

  const samples = pickLang(
    lang,
    [
      '5 కేజీల చక్కెర ₹225 నగదు',
      'రాము గారికి ₹160 కందిపప్పు ఉధార్ రాసుకో',
      'రమేష్ బాకీ ఎంత ఉంది?',
      'కందిపప్పు స్టాక్ ఎంత ఉంది?',
    ],
    [
      '5 किलो चीनी ₹225 नकद बिक्री',
      'रामू को ₹160 तूर दाल उधार लिखो',
      'रमेश का बाकी कितना है?',
      'तूर दाल का स्टॉक कितना बचा है?',
    ],
    [
      '5 kg Sugar sale ₹225 Cash',
      '1 kg Toor Dal 160 udhaar for Ramu',
      'How much does Ramesh owe?',
      'Check Toor Dal stock',
    ]
  );

  const linkedItem =
    linkedItemId && linkedItemId !== '__custom__'
      ? inventory.find((i) => i.id === linkedItemId)
      : undefined;

  const lowStockItems = inventory.filter((i) => i.qty <= i.lowStockThreshold);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="voice-modal-title"
      onClick={(e) => e.target === e.currentTarget && handleClose()}
    >
      <div className="bg-white rounded-xl border border-slate-200 w-full max-w-xl max-h-[92vh] overflow-y-auto shadow-2xl">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-rose-600 text-white flex items-center justify-center">
              <Mic className="w-5 h-5" />
            </div>
            <div>
              <h3 id="voice-modal-title" className="text-base font-bold text-slate-900">
                {t('voice_modal_title')}
              </h3>
              <p className="text-xs font-semibold text-blue-700">
                {pickLang(
                  lang,
                  'భాష: తెలుగు (te-IN)',
                  'भाषा: हिन्दी (hi-IN)',
                  'Language: English (en-IN)'
                )}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setVoiceReplyEnabled((v) => !v)}
              title={t('voice_tts_label')}
              aria-label={t('voice_tts_label')}
              className={`p-2 rounded-lg border text-xs font-semibold ${
                voiceReplyEnabled
                  ? 'bg-blue-50 border-blue-200 text-blue-700'
                  : 'bg-white border-slate-200 text-slate-500'
              }`}
            >
              {voiceReplyEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={handleClose}
              aria-label={t('btn_close')}
              className="p-1.5 text-slate-500 hover:text-slate-900 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-5 space-y-4">
          {errorBanner && (
            <div className="p-3.5 rounded-lg bg-rose-50 border border-rose-200 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
              <div className="text-xs text-rose-900 flex-1">
                <strong className="block">{errorBanner.title}</strong>
                <span className="mt-0.5 block">{errorBanner.body}</span>
              </div>
              <button
                type="button"
                onClick={() => setErrorBanner(null)}
                className="text-rose-700 hover:text-rose-900"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Voice Visualizer */}
          <div className="flex items-center justify-center gap-1.5 h-12">
            {[1, 2, 3, 4, 5].map((n) => (
              <div
                key={n}
                className={`w-1.5 rounded-full transition-all ${
                  isListening ? `bg-rose-600 animate-wave-${n}` : 'h-3 bg-slate-300'
                }`}
              />
            ))}
          </div>

          <p className="text-center text-sm font-semibold text-slate-800">
            {isListening ? t('voice_status_listening') : t('voice_status_ready')}
          </p>

          {/* Transcript Box */}
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
              <span className="font-semibold">{t('transcript_header')}</span>
              <span>Web Speech API</span>
            </div>
            <p className="text-sm font-medium text-slate-900 min-h-[40px]">
              {transcript || <span className="text-slate-400">{t('transcript_empty_hint')}</span>}
            </p>
          </div>

          {/* Mic Toggle */}
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => (isListening ? stopListening() : startListening())}
              className={`inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-bold text-white shadow-md transition-colors min-h-[44px] ${
                isListening ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'
              }`}
            >
              {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              <span>{isListening ? t('btn_stop_listening') : t('btn_start_listening')}</span>
            </button>
          </div>

          {/* Manual Fallback Input */}
          <div className="border border-slate-200 rounded-lg p-3 space-y-2">
            <label htmlFor="manual-voice-cmd" className="block text-xs font-bold text-slate-600">
              {t('manual_input_label')}
            </label>
            <div className="flex gap-2">
              <input
                id="manual-voice-cmd"
                type="text"
                value={manualInput}
                onChange={(e) => setManualInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    if (manualInput.trim()) {
                      setTranscript(manualInput.trim());
                      loadParsedCommand(manualInput.trim());
                    }
                  }
                }}
                placeholder={t('manual_input_ph')}
                className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-lg min-h-[40px]"
              />
              <button
                type="button"
                onClick={() => {
                  if (!manualInput.trim()) return;
                  setTranscript(manualInput.trim());
                  loadParsedCommand(manualInput.trim());
                }}
                className="px-4 py-2 text-xs font-bold text-white bg-blue-700 hover:bg-blue-800 rounded-lg min-h-[40px]"
              >
                {t('btn_parse_cmd')}
              </button>
            </div>
          </div>

          {/* INTENT 1: SALE CONFIRMATION CARD */}
          {parsedResult?.intent === 'sale' && (
            <div className="bg-emerald-50 border-2 border-emerald-200 rounded-xl p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-xs font-bold text-emerald-800">{t('parsed_order_badge')}</span>
                  <p className="text-xs text-emerald-700">{t('parsed_order_desc')}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setParsedResult(null)}
                  className="text-emerald-800 p-1"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {confirmError && (
                <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-800">
                  {confirmError}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-emerald-900 mb-1">
                  {t('label_linked_inventory')}
                </label>
                <select
                  value={linkedItemId}
                  onChange={(e) => handleLinkedItemChange(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-emerald-300 rounded-lg bg-white min-h-[40px]"
                >
                  {inventory.map((item) => (
                    <option key={item.id} value={item.id}>
                      {getProductLabel(item)} ({item.qty} {item.unit} · ₹{item.price}/{item.unit})
                    </option>
                  ))}
                  <option value="__custom__">{t('field_custom_product')}</option>
                </select>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-[11px] font-bold text-emerald-900 mb-1">
                    {t('label_product')}
                  </label>
                  <input
                    type="text"
                    value={productName}
                    onChange={(e) => setProductName(e.target.value)}
                    disabled={Boolean(linkedItem)}
                    className="w-full px-2.5 py-2 text-xs font-semibold border border-emerald-300 rounded-lg bg-white disabled:bg-slate-100 min-h-[38px]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-emerald-900 mb-1">
                    {t('label_quantity')} ({linkedItem ? linkedItem.unit : unit})
                  </label>
                  <input
                    type="number"
                    min={0.01}
                    step="any"
                    value={qtyNumeric}
                    onChange={(e) => {
                      const val = e.target.value;
                      setQtyNumeric(val);
                      recalculateVoiceAmount(val, unitPrice);
                    }}
                    className="w-full px-2.5 py-2 text-xs font-semibold tabular-nums border border-emerald-300 rounded-lg bg-white min-h-[38px]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-emerald-900 mb-1">
                    {t('field_sale_unit_price')}
                  </label>
                  <input
                    type="number"
                    min={0.01}
                    step="any"
                    value={unitPrice}
                    onChange={(e) => {
                      const val = e.target.value;
                      setUnitPrice(val);
                      recalculateVoiceAmount(qtyNumeric, val);
                    }}
                    className="w-full px-2.5 py-2 text-xs font-semibold tabular-nums border border-emerald-300 rounded-lg bg-white min-h-[38px]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-emerald-900 mb-1">
                    {t('label_amount')}
                  </label>
                  <input
                    type="number"
                    min={0.01}
                    step="any"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full px-2.5 py-2 text-xs font-bold tabular-nums border border-emerald-300 rounded-lg bg-white min-h-[38px]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-emerald-900 mb-1">
                    {t('field_sale_date')}
                  </label>
                  <input
                    type="date"
                    value={saleDate}
                    onChange={(e) => setSaleDate(e.target.value)}
                    className="w-full px-2.5 py-2 text-xs font-semibold tabular-nums border border-emerald-300 rounded-lg bg-white min-h-[38px]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-emerald-900 mb-1">
                    {t('label_payment_mode')}
                  </label>
                  <select
                    value={mode}
                    onChange={(e) => setMode(e.target.value as PaymentMode)}
                    className="w-full px-2.5 py-2 text-xs font-semibold border border-emerald-300 rounded-lg bg-white min-h-[38px]"
                  >
                    <option value="Cash">{t('opt_cash')}</option>
                    <option value="UPI">UPI</option>
                    <option value="Udhaar">{t('opt_udhaar')}</option>
                  </select>
                </div>
              </div>

              {mode === 'Udhaar' && customers.length > 0 && (
                <div>
                  <label className="block text-[11px] font-bold text-emerald-900 mb-1">
                    {t('field_select_customer')}
                  </label>
                  <select
                    value={customerId}
                    onChange={(e) => setCustomerId(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-emerald-300 rounded-lg bg-white min-h-[38px]"
                  >
                    <option value="">
                      {pickLang(
                        lang,
                        '-- సాధారణ ఉధార్ --',
                        '-- सामान्य उधार / बिना नाम --',
                        '-- Walk-in / Unassigned --'
                      )}
                    </option>
                    {customers.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} (₹{c.due})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setParsedResult(null)}
                  className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg min-h-[40px]"
                >
                  {t('btn_cancel_sale')}
                </button>
                <button
                  type="button"
                  onClick={handleConfirmSale}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg min-h-[40px]"
                >
                  <Check className="w-4 h-4" />
                  <span>{t('btn_confirm_sale')}</span>
                </button>
              </div>
            </div>
          )}

          {/* INTENT 2: CUSTOMER BALANCE QUERY RESULT */}
          {parsedResult?.intent === 'balance_query' && (
            <div className="bg-amber-50 border-2 border-amber-200 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-900">
                  <Users className="w-4 h-4" />
                  <span>{t('voice_intent_balance')}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setParsedResult(null)}
                  className="text-amber-800 p-1"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {parsedResult.matchedCustomer ? (
                <>
                  <div className="bg-white border border-amber-200 rounded-lg p-3 flex items-center justify-between gap-3">
                    <div>
                      <p className="font-bold text-slate-900">{parsedResult.matchedCustomer.name}</p>
                      <p className="text-xs text-slate-500">{parsedResult.matchedCustomer.phone}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-[11px] text-slate-500 block">
                        {t('label_current_due')}
                      </span>
                      <strong className="text-lg font-bold text-rose-700 tabular-nums">
                        ₹{parsedResult.matchedCustomer.due.toLocaleString('en-IN')}
                      </strong>
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const cust = parsedResult.matchedCustomer!;
                        handleClose();
                        onOpenCustomerHistory(cust);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-white border border-slate-300 text-slate-700 rounded-lg min-h-[38px]"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>{t('btn_history')}</span>
                    </button>
                    {parsedResult.matchedCustomer.due > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          const cust = parsedResult.matchedCustomer!;
                          handleClose();
                          onOpenRepaymentModal(cust);
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold bg-emerald-700 text-white rounded-lg min-h-[38px]"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{t('btn_collect')}</span>
                      </button>
                    )}
                  </div>
                </>
              ) : (
                <p className="text-xs text-amber-900">
                  {pickLang(
                    lang,
                    'ఆ పేరుతో కస్టమర్ కనుగొనబడలేదు. దయచేసి కస్టమర్ పేరు స్పష్టంగా చెప్పండి.',
                    'इस नाम का ग्राहक नहीं मिला। कृपया ग्राहक का नाम स्पष्ट रूप से बोलें।',
                    'No matching customer found. Try speaking the customer name clearly.'
                  )}
                </p>
              )}
            </div>
          )}

          {/* INTENT 3: STOCK CHECK QUERY RESULT */}
          {parsedResult?.intent === 'stock_query' && (
            <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-900">
                  <Package className="w-4 h-4" />
                  <span>{t('voice_intent_stock')}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setParsedResult(null)}
                  className="text-blue-800 p-1"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {parsedResult.matchedItem ? (
                <div className="bg-white border border-blue-200 rounded-lg p-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-bold text-slate-900">
                      {getProductLabel(parsedResult.matchedItem)}
                    </p>
                    <p className="text-xs text-slate-500 tabular-nums">
                      ₹{parsedResult.matchedItem.price}/{parsedResult.matchedItem.unit} ·{' '}
                      {t('th_threshold')}: {parsedResult.matchedItem.lowStockThreshold}
                    </p>
                  </div>
                  <div className="text-right">
                    <strong className="text-lg font-bold text-slate-900 tabular-nums block">
                      {parsedResult.matchedItem.qty} {parsedResult.matchedItem.unit}
                    </strong>
                    <button
                      type="button"
                      onClick={() => {
                        const target = parsedResult.matchedItem!;
                        handleClose();
                        onOpenRestockModal(target);
                      }}
                      className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:underline mt-0.5"
                    >
                      <PackagePlus className="w-3.5 h-3.5" />
                      <span>{t('inv_btn_restock')}</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-blue-900">
                    {pickLang(
                      lang,
                      `తక్కువ స్టాక్ సరుకులు (${lowStockItems.length}):`,
                      `कम स्टॉक वाला सामान (${lowStockItems.length}):`,
                      `Low-stock items (${lowStockItems.length}):`
                    )}
                  </p>
                  <ul className="space-y-1.5">
                    {lowStockItems.slice(0, 4).map((item) => (
                      <li
                        key={item.id}
                        className="bg-white border border-blue-200 rounded-lg px-3 py-2 flex items-center justify-between text-xs"
                      >
                        <span className="font-bold text-slate-900">{getProductLabel(item)}</span>
                        <span className="font-semibold text-rose-700 tabular-nums">
                          {item.qty} {item.unit}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* INTENT 4: REPAYMENT CONFIRMATION CARD */}
          {parsedResult?.intent === 'repayment' && (
            <div className="bg-emerald-50 border-2 border-emerald-200 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-900">
                  {t('voice_intent_repayment')}
                </span>
                <button
                  type="button"
                  onClick={() => setParsedResult(null)}
                  className="text-emerald-800 p-1"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {confirmError && (
                <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-800">
                  {confirmError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold text-emerald-900 mb-1">
                    {t('form_label_select_cust')}
                  </label>
                  <select
                    value={repayCustId}
                    onChange={(e) => setRepayCustId(e.target.value)}
                    className="w-full px-2.5 py-2 text-xs border border-emerald-300 rounded-lg bg-white min-h-[38px]"
                  >
                    {customers.length === 0 ? (
                      <option value="">
                        {pickLang(lang, '-- కస్టమర్లు లేరు --', '-- कोई ग्राहक नहीं --', '-- No customers --')}
                      </option>
                    ) : (
                      customers.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} (₹{c.due})
                        </option>
                      ))
                    )}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-emerald-900 mb-1">
                    {t('label_amount')}
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={repayAmt}
                    onChange={(e) => setRepayAmt(e.target.value)}
                    className="w-full px-2.5 py-2 text-xs tabular-nums border border-emerald-300 rounded-lg bg-white min-h-[38px]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-emerald-900 mb-1">
                    {t('label_payment_mode')}
                  </label>
                  <select
                    value={repayMode}
                    onChange={(e) => setRepayMode(e.target.value as PaymentMode)}
                    className="w-full px-2.5 py-2 text-xs border border-emerald-300 rounded-lg bg-white min-h-[38px]"
                  >
                    <option value="Cash">{t('opt_cash')}</option>
                    <option value="UPI">UPI</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setParsedResult(null)}
                  className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg min-h-[38px]"
                >
                  {t('btn_cancel')}
                </button>
                <button
                  type="button"
                  onClick={handleConfirmRepayment}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg min-h-[38px]"
                >
                  <Check className="w-4 h-4" />
                  <span>{t('btn_save_payment')}</span>
                </button>
              </div>
            </div>
          )}

          {/* Sample Commands */}
          <div className="space-y-1.5">
            <p className="text-xs font-bold text-slate-600">{t('suggestions_title')}</p>
            <div className="flex flex-col gap-1.5">
              {samples.map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => {
                    setTranscript(sample);
                    setManualInput(sample);
                    loadParsedCommand(sample);
                  }}
                  className="text-left text-xs px-3 py-2 rounded-lg border border-slate-200 hover:border-blue-400 hover:bg-blue-50 text-slate-700 transition-colors"
                >
                  "{sample}"
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="px-5 py-3 border-t border-slate-200 bg-slate-50 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => {
              setTranscript('');
              transcriptRef.current = '';
              setManualInput('');
              setParsedResult(null);
            }}
            className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg min-h-[38px]"
          >
            {t('btn_clear')}
          </button>
          <button
            type="button"
            onClick={() => {
              if (!transcript.trim()) {
                onShowToast(
                  pickLang(
                    lang,
                    'ముందుగా మాట్లాడండి లేదా కమాండ్ టైప్ చేయండి',
                    'पहले बोलें या कोई कमांड टाइप करें',
                    'Speak or type a command first'
                  ),
                  'warning'
                );
                return;
              }
              loadParsedCommand(transcript);
            }}
            className="px-4 py-2 text-xs font-bold text-white bg-blue-700 hover:bg-blue-800 rounded-lg min-h-[38px]"
          >
            {t('btn_test_action')}
          </button>
        </div>
      </div>
    </div>
  );
};
