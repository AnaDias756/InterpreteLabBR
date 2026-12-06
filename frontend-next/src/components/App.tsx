'use client';

import { useEffect, useState } from 'react';
import { isAxiosError } from 'axios';
import FileUpload from './FileUpload';
import PatientForm from './PatientForm';
import ManualEntryForm from './ManualEntryForm';
import ResultsDisplay from './ResultsDisplay';
import LoadingSpinner from './LoadingSpinner';
import ErrorAlert from './ErrorAlert';
import References from './References';
import { interpretLab, interpretLabManual, getApiStatus } from '@/services/api';
import { InterpretationResponse, PatientData, ManualLabValues } from '@/types';

const EMPTY_MANUAL_VALUES: ManualLabValues = {
  hemacias: '', hemoglobina: '', hematocrito: '', vcm: '', hcm: '', chcm: '', rdw: '',
  leucocitos: '', neutrofilos: '', eosinofilos: '', basofilos: '', linfocitos: '',
  monocitos: '', plaquetas: '',
};

// Tentativas extras de verificar a API enquanto o servidor (Render) acorda.
const MAX_HEALTH_RETRIES = 5;

export default function App() {
  const [file, setFile] = useState<File | null>(null);
  const [inputMode, setInputMode] = useState<'pdf' | 'manual'>('pdf');
  const [manualValues, setManualValues] = useState<ManualLabValues>(EMPTY_MANUAL_VALUES);
  const [patientData, setPatientData] = useState<PatientData>({
    genero: 'feminino',
    idade: ''
  });
  const [results, setResults] = useState<InterpretationResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorDetail, setErrorDetail] = useState<string | null>(null);
  const [apiStatus, setApiStatus] = useState<'checking' | 'online' | 'offline' | 'slow'>('checking');
  const [apiMessage, setApiMessage] = useState<string>('Verificando conexão...');

  // Verifica a API ao abrir a página e tenta de novo enquanto ela estiver offline.
  // Roda só no navegador (useEffect), por isso não interfere no pré-render do build.
  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let attempts = 0;

    const checkApi = async () => {
      setApiStatus('checking');
      setApiMessage('Verificando conexão com o servidor...');

      const status = await getApiStatus();
      if (cancelled) return;

      setApiStatus(status.status);
      if (status.status !== 'offline') {
        setApiMessage(status.message);
        return;
      }

      attempts += 1;
      setApiMessage(
        attempts > 2
          ? 'Servidor pode estar inicializando. Aguarde alguns minutos e tente novamente.'
          : 'Tentando conectar ao servidor...'
      );
      if (attempts < MAX_HEALTH_RETRIES) {
        timer = setTimeout(checkApi, 5000 + attempts * 2000);
      }
    };

    checkApi();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, []);

  const hasManualValues = Object.values(manualValues).some((v) => v !== '');

  const handleAnalyze = async () => {
    if (inputMode === 'pdf' && !file) {
      setError('Por favor, selecione um arquivo PDF');
      return;
    }

    if (inputMode === 'manual' && !hasManualValues) {
      setError('Por favor, informe ao menos um valor de exame');
      return;
    }

    if (!patientData.idade || patientData.idade === '') {
      setError('Por favor, informe a idade do paciente');
      return;
    }

    if (apiStatus === 'offline') {
      setError('Servidor offline. Verifique sua conexão ou aguarde o servidor inicializar.');
      return;
    }

    setLoading(true);
    setError(null);
    setErrorDetail(null);

    try {
      const response = inputMode === 'manual'
        ? await interpretLabManual(patientData, manualValues)
        : await interpretLab(file as File, patientData);
      setResults(response);
    } catch (err: unknown) {
      let errorMessage = 'Erro ao analisar o laudo';
      let errorDetailMsg: string | null = null;
      const detail = isAxiosError(err) ? err.response?.data?.detail : undefined;

      if (isAxiosError(err) && err.response?.status === 422 && detail) {
        errorDetailMsg = detail;
        errorMessage = 'Não foi possível interpretar o laudo enviado.';
      } else if (err instanceof Error && err.message) {
        errorMessage = err.message;
      } else if (detail) {
        errorMessage = detail;
      }

      setError(errorMessage);
      setErrorDetail(errorDetailMsg);

      // Se foi erro de conectividade, verifica o status da API novamente.
      const message = err instanceof Error ? err.message : '';
      if (message.includes('conectividade') || message.includes('timeout')) {
        setTimeout(async () => {
          const status = await getApiStatus();
          setApiStatus(status.status);
          setApiMessage(status.message);
        }, 2000);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setResults(null);
    setFile(null);
    setManualValues(EMPTY_MANUAL_VALUES);
    setError(null);
    setErrorDetail(null);
  };

  const switchMode = (mode: 'pdf' | 'manual') => {
    setInputMode(mode);
    setError(null);
    setErrorDetail(null);
  };

  const canAnalyze = inputMode === 'pdf' ? !!file : hasManualValues;

  return (
    <div className="App">
      <header className="App-header">
        <h1>🩸 Interpretador de Laudos de Hemograma</h1>
        <div className={`api-status ${apiStatus}`}>
          {apiStatus === 'checking' && '🔄 Verificando conexão...'}
          {apiStatus === 'online' && '🟢 Servidor Online'}
          {apiStatus === 'slow' && '🟡 Servidor Lento'}
          {apiStatus === 'offline' && '🔴 Servidor Offline'}
        </div>
        {apiMessage && (
          <div className="api-message">
            {apiMessage}
          </div>
        )}
      </header>

      <main className="App-main">
        {!results ? (
          <div className="upload-section">
            <div className="supported-exams-info">
              <h3>📋 Tipo de Exame Suportado</h3>
              <p>🩸 O sistema aceita apenas laudos de <strong>Hemograma Completo</strong>.</p>
            </div>

            <div className="input-mode-toggle">
              <button
                type="button"
                className={`mode-tab ${inputMode === 'pdf' ? 'active' : ''}`}
                onClick={() => switchMode('pdf')}
              >
                📄 Enviar PDF
              </button>
              <button
                type="button"
                className={`mode-tab ${inputMode === 'manual' ? 'active' : ''}`}
                onClick={() => switchMode('manual')}
              >
                ✍️ Digitar valores
              </button>
            </div>

            {inputMode === 'pdf' ? (
              <FileUpload file={file} onFileSelect={setFile} />
            ) : (
              <ManualEntryForm values={manualValues} onChange={setManualValues} />
            )}
            <PatientForm data={patientData} onChange={setPatientData} />

            <button
              onClick={handleAnalyze}
              disabled={!canAnalyze || !patientData.idade || patientData.idade === '' || loading || apiStatus === 'offline'}
              className="analyze-button"
            >
              {loading ? '⏳ Processando...' : apiStatus === 'slow' ? '🐌 Analisar (Pode ser lento)' : '🔍 Analisar Laudo'}
            </button>

            {apiStatus === 'slow' && (
              <div className="slow-warning">
                ⚠️ Primeira análise pode demorar até 5 minutos (servidor inicializando)
              </div>
            )}

            {loading && <LoadingSpinner />}
            {error && (
              <div className="error-message">
                ❌ {error}
                {errorDetail && (
                  <ErrorAlert
                    title="Não foi possível interpretar o laudo"
                    detail={errorDetail}
                    causes={[
                      'O tipo de exame enviado pode não estar entre os suportados atualmente. Apenas são aceitos exames do tipo Hemograma neste sistema.',
                      'PDF corrompido ou com formato/layout não suportado',
                      'Texto do laudo ilegível, muito distorcido ou apenas imagem',
                      'O arquivo não contém resultados de exames laboratoriais'
                    ]}
                    suggestions={[
                      'Verifique se o laudo é de um dos tipos suportados: Hemograma, Coagulograma ou Bioquímica Básica',
                      'Tente enviar outro PDF ou exportar novamente o laudo em melhor qualidade',
                      'Verifique se o PDF possui texto selecionável (não apenas imagens)',
                      'Se o problema persistir, verifique se o laudo segue formatos comuns de laboratórios'
                    ]}
                  />
                )}
              </div>
            )}
          </div>
        ) : (
          <ResultsDisplay results={results} onReset={handleReset} />
        )}
        <References />
      </main>
    </div>
  );
}
