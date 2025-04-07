import { 
  Survey, InsertSurvey, 
  SurveyQuestion, InsertSurveyQuestion,
  SurveyResponse, InsertSurveyResponse,
  SurveyAnswer, InsertSurveyAnswer
} from "@shared/schema";
import { storage } from "./storage";

// Asegurarse de que tenemos acceso a los métodos del storage
import "./storageImplementation";

// Obtiene una encuesta activa para un usuario
export async function getActiveSurveyForUser(userId: number): Promise<Survey | null> {
  // Obtener todas las encuestas activas
  const activeSurveys = await storage.getActiveSurveys();
  
  if (activeSurveys.length === 0) {
    return null;
  }
  
  // Obtener las respuestas del usuario
  const userResponses: SurveyResponse[] = [];
  for (const survey of activeSurveys) {
    const responses = await storage.getSurveyResponses(survey.id);
    userResponses.push(...responses.filter((response: SurveyResponse) => response.userId === userId));
  }
  
  // Filtrar encuestas que el usuario ya respondió
  const respondedSurveyIds = userResponses.map((response: SurveyResponse) => response.surveyId);
  const availableSurveys = activeSurveys.filter((survey: Survey) => !respondedSurveyIds.includes(survey.id));
  
  // Devolver la primera encuesta disponible o null si no hay
  return availableSurveys.length > 0 ? availableSurveys[0] : null;
}

// Calcula los resultados de una encuesta
export async function getSurveyResults(surveyId: number, period: string = 'all'): Promise<{
  totalResponses: number;
  questions: {
    id: number;
    questionText: string;
    questionType: string;
    results: any; // Depende del tipo de pregunta (promedios, conteos, texto)
  }[];
}> {
  // Obtener la encuesta
  const survey = await storage.getSurvey(surveyId);
  if (!survey) {
    throw new Error(`Encuesta con ID ${surveyId} no encontrada`);
  }
  
  // Obtener preguntas
  const questions = await storage.getSurveyQuestions(surveyId);
  
  // Obtener respuestas
  const responses = await storage.getSurveyResponses(surveyId);
  
  // Filtrar por período si es necesario
  const filteredResponses = filterResponsesByPeriod(responses, period);
  
  // Preparar resultados por pregunta
  const questionResults = await Promise.all(questions.map(async (question) => {
    // Obtener todas las respuestas para esta pregunta
    const questionAnswers: SurveyAnswer[] = [];
    
    for (const response of filteredResponses) {
      const answers = await storage.getSurveyAnswers(response.id);
      questionAnswers.push(...answers.filter(answer => answer.questionId === question.id));
    }
    
    // Procesar resultados según el tipo de pregunta
    let results;
    
    switch (question.questionType) {
      case 'scale_0_10':
      case 'scale_1_5':
        // Calcular promedio para preguntas de escala
        const numericValues = questionAnswers
          .map(answer => answer.answerValueNumeric)
          .filter((value): value is number => value !== null && value !== undefined);
        
        results = {
          average: numericValues.length > 0 
            ? numericValues.reduce((sum, val) => sum + val, 0) / numericValues.length 
            : 0,
          count: numericValues.length
        };
        break;
        
      case 'multiple_choice':
        // Contar opciones para preguntas de opción múltiple
        const optionCounts: { [option: string]: number } = {};
        
        // Inicializar contadores
        const options = question.options as string[] || [];
        options.forEach(option => {
          optionCounts[option] = 0;
        });
        
        // Contar respuestas
        questionAnswers.forEach(answer => {
          if (answer.answerValueText && optionCounts[answer.answerValueText] !== undefined) {
            optionCounts[answer.answerValueText]++;
          }
        });
        
        results = {
          optionCounts,
          totalAnswers: questionAnswers.length
        };
        break;
        
      case 'free_text':
        // Recopilar respuestas de texto
        results = {
          responses: questionAnswers
            .map(answer => answer.answerValueText)
            .filter(text => text !== null && text !== '')
        };
        break;
        
      default:
        results = { error: 'Tipo de pregunta no soportado' };
    }
    
    return {
      id: question.id,
      questionText: question.questionText,
      questionType: question.questionType,
      results
    };
  }));
  
  return {
    totalResponses: filteredResponses.length,
    questions: questionResults
  };
}

// Calcula la puntuación NPS (Net Promoter Score)
export async function calculateNPS(period: string = 'last30days'): Promise<{
  npsScore: number;
  detractors: number;
  passives: number;
  promoters: number;
  total: number;
}> {
  // Buscar la pregunta de NPS (asumimos que es una pregunta de escala 0-10 con la primera pregunta en las encuestas activas)
  const activeSurveys = await storage.getActiveSurveys();
  
  let npsQuestions: { surveyId: number, questionId: number }[] = [];
  
  // Buscar preguntas que podrían ser de NPS
  for (const survey of activeSurveys) {
    const questions = await storage.getSurveyQuestions(survey.id);
    // Asumimos que la primera pregunta de escala 0-10 es la pregunta NPS
    const npsQuestion = questions.find((q: SurveyQuestion) => q.questionType === 'scale_0_10');
    if (npsQuestion) {
      npsQuestions.push({ surveyId: survey.id, questionId: npsQuestion.id });
    }
  }
  
  // Si no encontramos ninguna, retornar valores por defecto
  if (npsQuestions.length === 0) {
    return {
      npsScore: 0,
      detractors: 0,
      passives: 0,
      promoters: 0,
      total: 0
    };
  }
  
  // Recopilar todas las respuestas a las preguntas NPS
  let detractors = 0; // 0-6
  let passives = 0;   // 7-8
  let promoters = 0;  // 9-10
  
  // Recorrer todas las posibles preguntas NPS
  for (const { surveyId, questionId } of npsQuestions) {
    const responses = await storage.getSurveyResponses(surveyId);
    const filteredResponses = filterResponsesByPeriod(responses, period);
    
    for (const response of filteredResponses) {
      const answers = await storage.getSurveyAnswers(response.id);
      const npsAnswer = answers.find((a: SurveyAnswer) => a.questionId === questionId);
      
      if (npsAnswer && npsAnswer.answerValueNumeric !== null) {
        const score = npsAnswer.answerValueNumeric;
        
        if (score <= 6) {
          detractors++;
        } else if (score <= 8) {
          passives++;
        } else {
          promoters++;
        }
      }
    }
  }
  
  const total = detractors + passives + promoters;
  
  // Calcular NPS (% promoters - % detractors) * 100
  const npsScore = total > 0 ? ((promoters / total) - (detractors / total)) * 100 : 0;
  
  return {
    npsScore,
    detractors,
    passives,
    promoters,
    total
  };
}

// Calcula la satisfacción general (basado en preguntas de satisfacción)
export async function calculateOverallSatisfaction(period: string = 'last30days'): Promise<{
  satisfactionScore: number;
  total: number;
}> {
  // Similar al NPS, pero buscamos preguntas de satisfacción (escala 1-5)
  const activeSurveys = await storage.getActiveSurveys();
  
  let satisfactionQuestions: { surveyId: number, questionId: number }[] = [];
  
  // Buscar preguntas que podrían ser de satisfacción
  for (const survey of activeSurveys) {
    const questions = await storage.getSurveyQuestions(survey.id);
    // Asumimos que las preguntas de escala 1-5 son preguntas de satisfacción
    const satQuestions = questions.filter((q: SurveyQuestion) => q.questionType === 'scale_1_5');
    satQuestions.forEach((q: SurveyQuestion) => {
      satisfactionQuestions.push({ surveyId: survey.id, questionId: q.id });
    });
  }
  
  // Si no encontramos ninguna, retornar valores por defecto
  if (satisfactionQuestions.length === 0) {
    return {
      satisfactionScore: 0,
      total: 0
    };
  }
  
  // Recopilar todas las respuestas a las preguntas de satisfacción
  let totalScore = 0;
  let totalResponses = 0;
  
  // Recorrer todas las posibles preguntas de satisfacción
  for (const { surveyId, questionId } of satisfactionQuestions) {
    const responses = await storage.getSurveyResponses(surveyId);
    const filteredResponses = filterResponsesByPeriod(responses, period);
    
    for (const response of filteredResponses) {
      const answers = await storage.getSurveyAnswers(response.id);
      const satAnswer = answers.find((a: SurveyAnswer) => a.questionId === questionId);
      
      if (satAnswer && satAnswer.answerValueNumeric !== null) {
        totalScore += satAnswer.answerValueNumeric;
        totalResponses++;
      }
    }
  }
  
  // Calcular promedio de satisfacción
  const satisfactionScore = totalResponses > 0 ? totalScore / totalResponses : 0;
  
  return {
    satisfactionScore,
    total: totalResponses
  };
}

// Función auxiliar para filtrar respuestas por período
function filterResponsesByPeriod(responses: SurveyResponse[], period: string): SurveyResponse[] {
  if (period === 'all') {
    return responses;
  }
  
  const today = new Date();
  const startDate = new Date();
  
  switch (period) {
    case 'last7days':
      startDate.setDate(today.getDate() - 7);
      break;
    case 'last30days':
      startDate.setDate(today.getDate() - 30);
      break;
    case 'last90days':
      startDate.setDate(today.getDate() - 90);
      break;
    case 'thisYear':
      startDate.setMonth(0);
      startDate.setDate(1);
      break;
    default:
      startDate.setDate(today.getDate() - 30); // Por defecto 30 días
  }
  
  return responses.filter(response => new Date(response.submittedAt) >= startDate);
}