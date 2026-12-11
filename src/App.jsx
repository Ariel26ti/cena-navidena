import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Check,
  Plus,
  Trash2,
  Lock,
  Download,
  Send,
  Users,
  UtensilsCrossed,
  Phone,
  LogOut,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Loader2,
  Info
} from 'lucide-react';

const API_URL = 'https://script.google.com/macros/s/AKfycbzTwrfvLECgobFbcSgmbVoka_GIRn4QwNMh2mhv0Tl8njZNODnQPpZoDlQ7y8TzfOreGA/exec';

const MENU_DATA = {
  general: {
    label: 'Menú General',
    options: [
      {
        id: 'gen-1',
        code: 'GENERAL - Opción 1',
        title: 'Pavo en salsa de duraznos (presas)',
        details: 'Arroz navideño, ensalada dulce, ensalada festiva, papas salteadas, bebida y postre (Mousse de Maracuyá).'
      },
      {
        id: 'gen-2',
        code: 'GENERAL - Opción 2',
        title: 'Filet Mignon',
        details: 'Arroz navideño, ensalada dulce, ensalada festiva, papas al horno, bebida y postre (Mousse de Maracuyá).'
      },
      {
        id: 'gen-3',
        code: 'GENERAL - Opción 3',
        title: 'Tilapia frita',
        details: 'Arroz, ensalada, patacones, bebida y postre (Mousse de Maracuyá).'
      }
    ]
  },
  vegetariano: {
    label: 'Menú Vegetariano',
    options: [
      {
        id: 'veg-1',
        code: 'VEGETARIANO - Opción 1',
        title: 'Carne de almendras ahumada en salsa de champiñones',
        details: 'Arroz navideño, ensalada dulce, ensalada rusa con mayonesa de almendras, papas salteadas con salsa de queso, bebida, postre (Mousse de Maracuyá) y chicharrón de carve.'
      },
      {
        id: 'veg-2',
        code: 'VEGETARIANO - Opción 2',
        title: 'Estrogonof de carne de nuez',
        details: 'Arroz navideño, ensalada dulce, salteado de legumbres, patacones, bebida, postre (Mousse de Maracuyá) y chicharrón de carve.'
      },
      {
        id: 'veg-3',
        code: 'VEGETARIANO - Opción 3',
        title: 'Pavo vegetariano',
        details: 'Ensalada de aguacate con perejil, arroz navideño, papitas al horno con salsa de queso, bebida, postre (Mousse de Maracuyá) y chicharrón de carve.'
      }
    ]
  },
  estudiantil: {
    label: 'Menú Estudiantil',
    options: [
      {
        id: 'est-1',
        code: 'ESTUDIANTIL - Opción 1',
        title: 'Nuggets de pollo (5 unid.)',
        details: 'Papitas fritas, ensalada, salsas, gaseosa y postre (pastel con helado).'
      },
      {
        id: 'est-2',
        code: 'ESTUDIANTIL - Opción 2',
        title: 'Salchipapa',
        details: 'Salchicha, papitas fritas, ensalada, salsas, gaseosa y postre (pastel con helado).'
      },
      {
        id: 'est-3',
        code: 'ESTUDIANTIL - Opción 3',
        title: 'Papi pollo (presa de pollo)',
        details: 'Papitas fritas, ensalada, salsas y gaseosa.'
      }
    ]
  }
};

const ALL_OPTIONS = [
  ...MENU_DATA.general.options,
  ...MENU_DATA.vegetariano.options,
  ...MENU_DATA.estudiantil.options
];

const ADMIN_PIN = '2026';
const PHONE_KEY = 'cena_navidena_whatsapp_v1';

function MenuSelector({ category, onCategoryChange, selectedOptionId, onSelectOption }) {
  const currentOptions = MENU_DATA[category].options;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-1.5 bg-slate-100 p-1 rounded-xl">
        {Object.entries(MENU_DATA).map(([key, group]) => {
          const active = category === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onCategoryChange(key)}
              className={`py-2 px-2 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                active
                  ? 'bg-white text-emerald-800 shadow-sm font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {group.label.replace('Menú ', '')}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-2.5">
        {currentOptions.map((item) => {
          const isSelected = selectedOptionId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectOption(item.id)}
              className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-start justify-between gap-3 ${
                isSelected
                  ? 'border-emerald-600 bg-emerald-50/70 ring-1 ring-emerald-600'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div className="space-y-1">
                <div className="font-semibold text-sm text-slate-900">{item.title}</div>
                <p className="text-xs text-slate-500 leading-relaxed">{item.details}</p>
              </div>
              <div
                className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 border ${
                  isSelected
                    ? 'bg-emerald-600 border-emerald-600 text-white'
                    : 'border-slate-300 bg-white'
                }`}
              >
                {isSelected && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState('form');
  const [records, setRecords] = useState([]);
  const [isLoadingRecords, setIsLoadingRecords] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [coordinatorPhone, setCoordinatorPhone] = useState(() => {
    return localStorage.getItem(PHONE_KEY) || '';
  });

  const [mainName, setMainName] = useState('');
  const [mainCategory, setMainCategory] = useState('general');
  const [mainOptionId, setMainOptionId] = useState('');

  const [spouseName, setSpouseName] = useState('');
  const [spouseCategory, setSpouseCategory] = useState('general');
  const [spouseOptionId, setSpouseOptionId] = useState('');

  const [children, setChildren] = useState([]);

  const [errorMsg, setErrorMsg] = useState('');
  const [lastSubmitted, setLastSubmitted] = useState(null);

  const [isUnlocked, setIsUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);
  const [phoneSavedNotice, setPhoneSavedNotice] = useState(false);

  const fetchRecords = useCallback(async () => {
    setIsLoadingRecords(true);
    try {
      const response = await fetch(API_URL);
      const data = await response.json();
      if (data.status === 'ok' && Array.isArray(data.records)) {
        setRecords(data.records);
      }
    } catch {
      setErrorMsg('No se pudieron cargar los registros desde la nube.');
    } finally {
      setIsLoadingRecords(false);
    }
  }, []);

  useEffect(() => {
    if (isUnlocked && activeTab === 'admin') {
      fetchRecords();
    }
  }, [isUnlocked, activeTab, fetchRecords]);

  const handleAddChild = () => {
    setChildren((prev) => [
      ...prev,
      {
        id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random()),
        name: '',
        category: 'estudiantil',
        optionId: ''
      }
    ]);
  };

  const handleUpdateChild = (id, patch) => {
    setChildren((prev) =>
      prev.map((child) => (child.id === id ? { ...child, ...patch } : child))
    );
  };

  const handleRemoveChild = (id) => {
    setChildren((prev) => prev.filter((child) => child.id !== id));
  };

  const getOptionById = (id) => ALL_OPTIONS.find((opt) => opt.id === id);

  const buildWhatsAppUrl = (record) => {
    const lines = [
      '*CONFIRMACIÓN MENÚ - CENA NAVIDEÑA*',
      '',
      `• *${record.main.name}:* ${record.main.menuCode} (${record.main.menuTitle})`
    ];

    if (record.spouse) {
      lines.push(
        `• *${record.spouse.name} (Esposa):* ${record.spouse.menuCode} (${record.spouse.menuTitle})`
      );
    }

    record.children.forEach((child, idx) => {
      lines.push(
        `• *${child.name} (Hijo/a ${idx + 1}):* ${child.menuCode} (${child.menuTitle})`
      );
    });

    lines.push('', `Total personas: ${1 + (record.spouse ? 1 : 0) + record.children.length}`);

    const text = encodeURIComponent(lines.join('\n'));
    const cleanPhone = coordinatorPhone.replace(/\D/g, '');
    return cleanPhone
      ? `https://wa.me/${cleanPhone}?text=${text}`
      : `https://api.whatsapp.com/send?text=${text}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setErrorMsg('');

    if (!mainName.trim()) {
      setErrorMsg('Por favor ingresa tu nombre.');
      return;
    }
    if (!mainOptionId) {
      setErrorMsg('Por favor selecciona una opción de menú para ti.');
      return;
    }
    if (!spouseName.trim()) {
      setErrorMsg('Por favor ingresa el nombre de tu esposa.');
      return;
    }
    if (!spouseOptionId) {
      setErrorMsg('Por favor selecciona una opción de menú para tu esposa.');
      return;
    }

    for (let i = 0; i < children.length; i += 1) {
      if (!children[i].name.trim()) {
        setErrorMsg(`Por favor ingresa el nombre del hijo/a #${i + 1}.`);
        return;
      }
      if (!children[i].optionId) {
        setErrorMsg(`Por favor selecciona un menú para ${children[i].name.trim()}.`);
        return;
      }
    }

    const mainOpt = getOptionById(mainOptionId);
    const spouseOpt = getOptionById(spouseOptionId);

    const newRecord = {
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      createdAt: new Date().toLocaleString('es-EC'),
      main: {
        name: mainName.trim(),
        menuId: mainOpt.id,
        menuCode: mainOpt.code,
        menuTitle: mainOpt.title
      },
      spouse: {
        name: spouseName.trim(),
        menuId: spouseOpt.id,
        menuCode: spouseOpt.code,
        menuTitle: spouseOpt.title
      },
      children: children.map((child) => {
        const opt = getOptionById(child.optionId);
        return {
          name: child.name.trim(),
          menuId: opt.id,
          menuCode: opt.code,
          menuTitle: opt.title
        };
      })
    };

    setIsSubmitting(true);
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8'
        },
        body: JSON.stringify({
          action: 'create',
          record: newRecord
        })
      });
      const result = await response.json();
      if (result.status === 'ok') {
        setRecords((prev) => [newRecord, ...prev]);
        setLastSubmitted(newRecord);
      } else if (result.status === 'duplicate') {
        setErrorMsg(
          result.message ||
            'Este nombre ya se encuentra registrado. Solo se permite un registro por familia.'
        );
      } else {
        setErrorMsg('Error al guardar el registro. Intenta nuevamente.');
      }
    } catch {
      setErrorMsg('Error de conexión al guardar. Verifica tu internet e intenta otra vez.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetForm = () => {
    setMainName('');
    setMainCategory('general');
    setMainOptionId('');
    setSpouseName('');
    setSpouseCategory('general');
    setSpouseOptionId('');
    setChildren([]);
    setErrorMsg('');
    setLastSubmitted(null);
  };

  const handleUnlock = (e) => {
    e.preventDefault();
    if (pinInput.trim() === ADMIN_PIN) {
      setIsUnlocked(true);
      setPinError(false);
      setPinInput('');
    } else {
      setPinError(true);
    }
  };

  const handleSavePhone = () => {
    localStorage.setItem(PHONE_KEY, coordinatorPhone.trim());
    setPhoneSavedNotice(true);
    setTimeout(() => setPhoneSavedNotice(false), 2500);
  };

  const handleDeleteRecord = async (id) => {
    setDeletingId(id);
    try {
      await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8'
        },
        body: JSON.stringify({
          action: 'delete',
          id: id
        })
      });
      setRecords((prev) => prev.filter((item) => item.id !== id));
    } catch {
      setErrorMsg('No se pudo eliminar el registro.');
    } finally {
      setDeletingId(null);
    }
  };

  const summaryCounts = useMemo(() => {
    const counts = {};
    ALL_OPTIONS.forEach((opt) => {
      counts[opt.id] = { ...opt, count: 0 };
    });

    records.forEach((rec) => {
      if (counts[rec.main.menuId]) counts[rec.main.menuId].count += 1;
      if (rec.spouse && counts[rec.spouse.menuId]) counts[rec.spouse.menuId].count += 1;
      rec.children.forEach((child) => {
        if (counts[child.menuId]) counts[child.menuId].count += 1;
      });
    });

    return Object.values(counts);
  }, [records]);

  const totalPeople = useMemo(() => {
    return records.reduce(
      (acc, rec) => acc + 1 + (rec.spouse ? 1 : 0) + rec.children.length,
      0
    );
  }, [records]);

  const handleExportExcel = () => {
    const escapeHtml = (str) =>
      String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');

    const summaryRows = summaryCounts
      .map(
        (item) => `
        <tr>
          <td>${escapeHtml(item.code)}</td>
          <td>${escapeHtml(item.title)}</td>
          <td style="text-align:center;font-weight:bold;">${item.count}</td>
        </tr>`
      )
      .join('');

    const detailRows = [];
    records.forEach((rec, index) => {
      const familyNum = index + 1;
      detailRows.push(`
        <tr>
          <td>${familyNum}</td>
          <td>${escapeHtml(rec.main.name)}</td>
          <td>Titular</td>
          <td>${escapeHtml(rec.main.menuCode)}</td>
          <td>${escapeHtml(rec.main.menuTitle)}</td>
          <td>${escapeHtml(rec.createdAt)}</td>
        </tr>`);
      if (rec.spouse) {
        detailRows.push(`
          <tr>
            <td>${familyNum}</td>
            <td>${escapeHtml(rec.spouse.name)}</td>
            <td>Esposa</td>
            <td>${escapeHtml(rec.spouse.menuCode)}</td>
            <td>${escapeHtml(rec.spouse.menuTitle)}</td>
            <td>${escapeHtml(rec.createdAt)}</td>
          </tr>`);
      }
      rec.children.forEach((child) => {
        detailRows.push(`
          <tr>
            <td>${familyNum}</td>
            <td>${escapeHtml(child.name)}</td>
            <td>Hijo/a</td>
            <td>${escapeHtml(child.menuCode)}</td>
            <td>${escapeHtml(child.menuTitle)}</td>
            <td>${escapeHtml(rec.createdAt)}</td>
          </tr>`);
      });
    });

    const html = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
      <head><meta charset="UTF-8" /></head>
      <body>
        <h3>RESUMEN DE PLATOS PARA HOSTERÍA (TOTAL PERSONAS: ${totalPeople})</h3>
        <table border="1" cellpadding="6" cellspacing="0">
          <thead>
            <tr style="background-color:#065f46;color:#ffffff;">
              <th>Categoría</th>
              <th>Plato</th>
              <th>Cantidad</th>
            </tr>
          </thead>
          <tbody>${summaryRows}</tbody>
        </table>
        <br />
        <h3>DETALLE POR ASISTENTE</h3>
        <table border="1" cellpadding="6" cellspacing="0">
          <thead>
            <tr style="background-color:#1e293b;color:#ffffff;">
              <th>Familia #</th>
              <th>Nombre</th>
              <th>Parentesco</th>
              <th>Categoría</th>
              <th>Plato Elegido</th>
              <th>Fecha Registro</th>
            </tr>
          </thead>
          <tbody>${detailRows.join('')}</tbody>
        </table>
      </body>
      </html>
    `;

    const blob = new Blob(['\ufeff', html], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Menus_Cena_Navidena_${new Date().toISOString().slice(0, 10)}.xls`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
        <div className="max-w-3xl mx-auto px-4 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-700 text-white flex items-center justify-center shrink-0">
              <UtensilsCrossed className="w-5 h-5" />
            </div>
            <span className="font-bold text-base sm:text-lg tracking-tight text-slate-900">
              Cena Navideña
            </span>
          </div>

          <nav className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setActiveTab('form')}
              className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                activeTab === 'form'
                  ? 'bg-white text-slate-900 shadow-sm font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Selección de Menú
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('admin')}
              className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all flex items-center gap-1.5 ${
                activeTab === 'admin'
                  ? 'bg-white text-slate-900 shadow-sm font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Lock className="w-3.5 h-3.5" />
              Coordinación
            </button>
          </nav>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-6 sm:py-8">
        {activeTab === 'form' ? (
          lastSubmitted ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
              <div className="flex items-center gap-3 text-emerald-700">
                <CheckCircle2 className="w-8 h-8 shrink-0" />
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Selección registrada</h2>
                  <p className="text-sm text-slate-500">
                    Tu pedido ya quedó guardado en el sistema. También puedes enviarlo por WhatsApp.
                  </p>
                </div>
              </div>

              <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-2.5 text-sm">
                <div className="flex justify-between gap-2">
                  <span className="font-semibold text-slate-800">{lastSubmitted.main.name}</span>
                  <span className="text-emerald-700 font-medium text-right">
                    {lastSubmitted.main.menuTitle}
                  </span>
                </div>
                {lastSubmitted.spouse && (
                  <div className="flex justify-between gap-2 border-t border-slate-200 pt-2">
                    <span className="font-semibold text-slate-800">
                      {lastSubmitted.spouse.name} (Esposa)
                    </span>
                    <span className="text-emerald-700 font-medium text-right">
                      {lastSubmitted.spouse.menuTitle}
                    </span>
                  </div>
                )}
                {lastSubmitted.children.map((child, idx) => (
                  <div
                    key={idx}
                    className="flex justify-between gap-2 border-t border-slate-200 pt-2"
                  >
                    <span className="font-semibold text-slate-800">
                      {child.name} (Hijo/a)
                    </span>
                    <span className="text-emerald-700 font-medium text-right">
                      {child.menuTitle}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <a
                  href={buildWhatsAppUrl(lastSubmitted)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors"
                >
                  <Send className="w-4 h-4" />
                  Enviar respaldo por WhatsApp
                </a>
                <button
                  type="button"
                  onClick={handleResetForm}
                  className="py-3 px-4 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 font-medium text-sm transition-colors"
                >
                  Registrar otra familia
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="bg-amber-50 border border-amber-200 text-amber-900 px-4 py-3 rounded-xl text-xs sm:text-sm flex items-center gap-2.5">
                <Info className="w-4 h-4 text-amber-700 shrink-0" />
                <span>
                  <strong>Importante:</strong> Este formulario debe llenarse{' '}
                  <strong>una sola vez por familia</strong>.
                </span>
              </div>

              {errorMsg && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm flex items-center gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                    Nombre
                  </label>
                  <input
                    type="text"
                    value={mainName}
                    onChange={(e) => setMainName(e.target.value)}
                    placeholder="Ingresa tu nombre completo"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-transparent text-sm"
                  />
                </div>

                <div>
                  <span className="block text-sm font-semibold text-slate-800 mb-2">
                    Elige tu menú (1 opción)
                  </span>
                  <MenuSelector
                    category={mainCategory}
                    onCategoryChange={(cat) => {
                      setMainCategory(cat);
                      setMainOptionId('');
                    }}
                    selectedOptionId={mainOptionId}
                    onSelectOption={setMainOptionId}
                  />
                </div>
              </section>

              <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                    Nombre de la esposa
                  </label>
                  <input
                    type="text"
                    value={spouseName}
                    onChange={(e) => setSpouseName(e.target.value)}
                    placeholder="Ingresa el nombre de tu esposa"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-transparent text-sm"
                  />
                </div>

                <div>
                  <span className="block text-sm font-semibold text-slate-800 mb-2">
                    Menú de la esposa (1 opción)
                  </span>
                  <MenuSelector
                    category={spouseCategory}
                    onCategoryChange={(cat) => {
                      setSpouseCategory(cat);
                      setSpouseOptionId('');
                    }}
                    selectedOptionId={spouseOptionId}
                    onSelectOption={setSpouseOptionId}
                  />
                </div>
              </section>

              <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-slate-600" />
                    <span className="text-sm font-semibold text-slate-800">
                      Hijos ({children.length})
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddChild}
                    className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-medium px-3.5 py-2 rounded-xl transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    Agregar hijo
                  </button>
                </div>

                {children.length > 0 && (
                  <div className="space-y-5">
                    {children.map((child, idx) => (
                      <div
                        key={child.id}
                        className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-4"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                            Hijo/a #{idx + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveChild(child.id)}
                            className="text-red-600 hover:text-red-700 text-xs font-medium inline-flex items-center gap-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Quitar
                          </button>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Nombre del hijo/a
                          </label>
                          <input
                            type="text"
                            value={child.name}
                            onChange={(e) =>
                              handleUpdateChild(child.id, { name: e.target.value })
                            }
                            placeholder="Ingresa el nombre"
                            className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600 text-sm"
                          />
                        </div>

                        <MenuSelector
                          category={child.category}
                          onCategoryChange={(cat) =>
                            handleUpdateChild(child.id, { category: cat, optionId: '' })
                          }
                          selectedOptionId={child.optionId}
                          onSelectOption={(optId) =>
                            handleUpdateChild(child.id, { optionId: optId })
                          }
                        />
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white font-semibold py-3.5 px-6 rounded-xl shadow-sm transition-colors text-sm sm:text-base flex items-center justify-center gap-2"
              >
                {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                {isSubmitting ? 'Verificando y guardando...' : 'Confirmar Selección de Menú'}
              </button>
            </form>
          )
        ) : !isUnlocked ? (
          <div className="max-w-sm mx-auto bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="w-11 h-11 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center mx-auto">
              <Lock className="w-5 h-5" />
            </div>
            <div className="text-center space-y-1">
              <h2 className="text-base font-bold text-slate-900">Acceso Coordinación</h2>
              <p className="text-xs text-slate-500">
                Ingresa la clave para ver el consolidado y exportar a Excel.
              </p>
            </div>
            <form onSubmit={handleUnlock} className="space-y-3">
              <input
                type="password"
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value);
                  setPinError(false);
                }}
                placeholder="Clave de acceso"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-center tracking-widest focus:outline-none focus:ring-2 focus:ring-emerald-600 text-sm"
              />
              {pinError && (
                <p className="text-xs text-red-600 text-center">Clave incorrecta.</p>
              )}
              <button
                type="submit"
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2.5 rounded-xl text-sm transition-colors"
              >
                Ingresar
              </button>
            </form>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">Panel de Coordinación</h2>
                <p className="text-xs text-slate-500">
                  {records.length} familias registradas · {totalPeople} platos en total
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={fetchRecords}
                  disabled={isLoadingRecords}
                  className="inline-flex items-center gap-1.5 border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs sm:text-sm font-medium px-3 py-2 rounded-xl transition-colors"
                >
                  <RefreshCw className={`w-4 h-4 ${isLoadingRecords ? 'animate-spin' : ''}`} />
                  Actualizar
                </button>
                <button
                  type="button"
                  onClick={handleExportExcel}
                  disabled={records.length === 0}
                  className="inline-flex items-center gap-1.5 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-40 text-white text-xs sm:text-sm font-semibold px-3.5 py-2 rounded-xl transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Exportar Excel
                </button>
                <button
                  type="button"
                  onClick={() => setIsUnlocked(false)}
                  className="inline-flex items-center gap-1.5 border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs sm:text-sm font-medium px-3 py-2 rounded-xl transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Salir
                </button>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <Phone className="w-3.5 h-3.5 text-emerald-700" />
                WhatsApp de recepción de pedidos (con código de país, ej: 593999999999)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={coordinatorPhone}
                  onChange={(e) => setCoordinatorPhone(e.target.value)}
                  placeholder="593987654321"
                  className="flex-1 px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
                <button
                  type="button"
                  onClick={handleSavePhone}
                  className="bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-medium px-4 py-2 rounded-xl transition-colors"
                >
                  Guardar
                </button>
              </div>
              {phoneSavedNotice && (
                <p className="text-xs text-emerald-700 font-medium">
                  Número guardado correctamente.
                </p>
              )}
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
              <h3 className="text-sm font-bold text-slate-900">
                Consolidado por Plato (Hostería)
              </h3>
              <div className="divide-y divide-slate-100">
                {summaryCounts.map((item) => (
                  <div
                    key={item.id}
                    className="py-2.5 flex items-center justify-between gap-3 text-sm"
                  >
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-400 block">
                        {item.code}
                      </span>
                      <span className="font-medium text-slate-800">{item.title}</span>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold ${
                        item.count > 0
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-100 text-slate-400'
                      }`}
                    >
                      {item.count}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
              <h3 className="text-sm font-bold text-slate-900">
                Registros Individuales ({records.length})
              </h3>
              {isLoadingRecords ? (
                <div className="py-8 flex items-center justify-center gap-2 text-xs text-slate-500">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Cargando registros desde la nube...
                </div>
              ) : records.length === 0 ? (
                <p className="text-xs text-slate-500 py-4 text-center">
                  Aún no hay selecciones registradas.
                </p>
              ) : (
                <div className="space-y-3">
                  {records.map((rec) => (
                    <div
                      key={rec.id}
                      className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2 text-xs sm:text-sm"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-bold text-slate-900">{rec.main.name}</div>
                          <div className="text-slate-500 text-xs">{rec.createdAt}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteRecord(rec.id)}
                          disabled={deletingId === rec.id}
                          className="text-red-600 hover:text-red-700 p-1 disabled:opacity-40"
                          title="Eliminar registro"
                        >
                          {deletingId === rec.id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Trash2 className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                      <div className="text-slate-700">
                        • <strong>Titular:</strong> {rec.main.menuTitle}
                      </div>
                      {rec.spouse && (
                        <div className="text-slate-700">
                          • <strong>Esposa ({rec.spouse.name}):</strong> {rec.spouse.menuTitle}
                        </div>
                      )}
                      {rec.children.map((child, i) => (
                        <div key={i} className="text-slate-700">
                          • <strong>Hijo/a ({child.name}):</strong> {child.menuTitle}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}