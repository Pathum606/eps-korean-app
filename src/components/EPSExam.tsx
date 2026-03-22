import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ListeningQuestion, ReadingQuestion } from '../types';
import { speakKorean, preloadKoreanAudio, stopAllAudio } from '../services/ttsService';
import { db, auth } from '../firebase';
import { doc, updateDoc, arrayUnion } from 'firebase/firestore';
import { jsPDF } from 'jspdf';
import { 
  Volume2, 
  CheckCircle2, 
  XCircle, 
  Trophy, 
  RotateCcw, 
  X, 
  Settings, 
  Key as KeyIcon,
  Timer,
  AlertCircle,
  FileDown,
  User
} from 'lucide-react';

// Helper to shuffle array
const shuffleArray = <T,>(array: T[]): T[] => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

// Pool of 60 EPS-style questions with Korean-only options
const EPS_QUESTIONS: ListeningQuestion[] = [
  { id: 'l1', koreanText: '안녕하세요. 만나서 반갑습니다.', options: ['안녕하세요', '반갑습니다', '어서 오세요', '안녕히 계세요'], correctAnswer: '안녕하세요', category: 'Greetings' },
  { id: 'l2', koreanText: '이 사과 얼마예요?', options: ['천 원이에요', '사과예요', '맛있어요', '비싸요'], correctAnswer: '천 원이에요', category: 'Buying' },
  { id: 'l3', koreanText: '지금 몇 시예요?', options: ['두 시예요', '오늘이에요', '내일이에요', '어제예요'], correctAnswer: '두 시예요', category: 'Time' },
  { id: 'l4', koreanText: '화장실이 어디에 있어요?', options: ['저기에 있어요', '화장실이에요', '깨끗해요', '멀어요'], correctAnswer: '저기에 있어요', category: 'Directions' },
  { id: 'l5', koreanText: '어디에서 일해요?', options: ['공장에서 일해요', '회사원이에요', '일이 많아요', '열심히 해요'], correctAnswer: '공장에서 일해요', category: 'Work' },
  { id: 'l6', koreanText: '한국어 공부를 해요.', options: ['공부해요', '운동해요', '노래해요', '요리해요'], correctAnswer: '공부해요', category: 'Daily' },
  { id: 'l7', koreanText: '배가 고파요. 밥을 먹고 싶어요.', options: ['식당에 가요', '학교에 가요', '병원에 가요', '약국에 가요'], correctAnswer: '식당에 가요', category: 'Daily' },
  { id: 'l8', koreanText: '오늘 날씨가 어때요?', options: ['맑아요', '추워요', '더워요', '비가 와요'], correctAnswer: '맑아요', category: 'Weather' },
  { id: 'l9', koreanText: '버스 정류장이 어디입니까?', options: ['오른쪽이에요', '왼쪽이에요', '똑바로 가세요', '뒤로 가세요'], correctAnswer: '오른쪽이에요', category: 'Directions' },
  { id: 'l10', koreanText: '제 이름은 김철수입니다.', options: ['김철수', '이영희', '박민수', '최지우'], correctAnswer: '김철수', category: 'Introduction' },
  { id: 'l11', koreanText: '가족이 몇 명이에요?', options: ['네 명이에요', '선생님이에요', '학생이에요', '친구예요'], correctAnswer: '네 명이에요', category: 'Family' },
  { id: 'l12', koreanText: '주말에 뭐 했어요?', options: ['등산했어요', '공부해요', '일해요', '자요'], correctAnswer: '등산했어요', category: 'Daily' },
  { id: 'l13', koreanText: '이거 하나 주세요.', options: ['여기 있어요', '얼마예요', '뭐예요', '누구예요'], correctAnswer: '여기 있어요', category: 'Buying' },
  { id: 'l14', koreanText: '한국에 가고 싶어요.', options: ['비행기를 타요', '버스를 타요', '기차를 타요', '배를 타요'], correctAnswer: '비행기를 타요', category: 'Daily' },
  { id: 'l15', koreanText: '직업이 무엇입니까?', options: ['요리사예요', '한국 사람이에요', '서른 살이에요', '이름이에요'], correctAnswer: '요리사예요', category: 'Work' },
  { id: 'l16', koreanText: '어제 영화를 봤어요.', options: ['재미있었어요', '맛있었어요', '예뻤어요', '좋았어요'], correctAnswer: '재미있었어요', category: 'Daily' },
  { id: 'l17', koreanText: '커피 한 잔 주세요.', options: ['여기 있습니다', '맛있습니다', '뜨겁습니다', '차갑습니다'], correctAnswer: '여기 있습니다', category: 'Buying' },
  { id: 'l18', koreanText: '내일 친구를 만나요.', options: ['시내에서 만나요', '집에서 자요', '공부해요', '일해요'], correctAnswer: '시내에서 만나요', category: 'Daily' },
  { id: 'l19', koreanText: '생일이 언제예요?', options: ['오월 십일이에요', '월요일이에요', '아침이에요', '내일이에요'], correctAnswer: '오월 십일이에요', category: 'Daily' },
  { id: 'l20', koreanText: '머리가 아파요. 약국이 어디예요?', options: ['저기예요', '여기예요', '어디예요', '거기예요'], correctAnswer: '저기예요', category: 'Health' },
  { id: 'l21', koreanText: '식당이 어디에 있습니까?', options: ['이층에 있어요', '일층에 있어요', '삼층에 있어요', '지하에 있어요'], correctAnswer: '이층에 있어요', category: 'Directions' },
  { id: 'l22', koreanText: '무슨 음식을 좋아해요?', options: ['불고기를 좋아해요', '김치를 좋아해요', '비빔밥을 좋아해요', '냉면을 좋아해요'], correctAnswer: '불고기를 좋아해요', category: 'Food' },
  { id: 'l23', koreanText: '어디에 가요?', options: ['시장에 가요', '학교에 가요', '회사에 가요', '집에 가요'], correctAnswer: '시장에 가요', category: 'Daily' },
  { id: 'l24', koreanText: '비가 와요. 우산이 있어요?', options: ['네, 있어요', '아니요, 없어요', '몰라요', '글쎄요'], correctAnswer: '네, 있어요', category: 'Weather' },
  { id: 'l25', koreanText: '이름이 무엇입니까?', options: ['박지성입니다', '한국입니다', '학생입니다', '회사원입니다'], correctAnswer: '박지성입니다', category: 'Introduction' },
  { id: 'l26', koreanText: '한국 노래를 들어요.', options: ['좋아요', '싫어요', '나빠요', '슬퍼요'], correctAnswer: '좋아요', category: 'Daily' },
  { id: 'l27', koreanText: '몇 살이에요?', options: ['스무 살이에요', '한국 사람이에요', '학생이에요', '이름이에요'], correctAnswer: '스무 살이에요', category: 'Introduction' },
  { id: 'l28', koreanText: '우유를 마셔요.', options: ['맛있어요', '매워요', '짜요', '써요'], correctAnswer: '맛있어요', category: 'Daily' },
  { id: 'l29', koreanText: '학교에 가요.', options: ['공부하러 가요', '놀러 가요', '일하러 가요', '자러 가요'], correctAnswer: '공부하러 가요', category: 'Daily' },
  { id: 'l30', koreanText: '책을 읽어요.', options: ['도서관에서 읽어요', '식당에서 읽어요', '공원에서 읽어요', '시장에서 읽어요'], correctAnswer: '도서관에서 읽어요', category: 'Daily' },
  { id: 'l31', koreanText: '어제 무엇을 했어요?', options: ['친구를 만났어요', '친구를 만나요', '친구를 만날 거예요', '친구를 만나고 싶어요'], correctAnswer: '친구를 만났어요', category: 'Daily' },
  { id: 'l32', koreanText: '주말에 등산을 해요.', options: ['산에 가요', '바다에 가요', '강에 가요', '공원에 가요'], correctAnswer: '산에 가요', category: 'Daily' },
  { id: 'l33', koreanText: '사과 세 개 주세요.', options: ['삼천 원입니다', '이천 원입니다', '사천 원입니다', '오천 원입니다'], correctAnswer: '삼천 원입니다', category: 'Buying' },
  { id: 'l34', koreanText: '어머니는 요리를 하십니다.', options: ['부엌에 계세요', '방에 계세요', '거실에 계세요', '화장실에 계세요'], correctAnswer: '부엌에 계세요', category: 'Family' },
  { id: 'l35', koreanText: '아버지는 회사에 가십니다.', options: ['일하러 가세요', '놀러 가세요', '공부하러 가세요', '운동하러 가세요'], correctAnswer: '일하러 가세요', category: 'Family' },
  { id: 'l36', koreanText: '동생은 잠을 자요.', options: ['침대에서 자요', '의자에서 자요', '책상에서 자요', '바닥에서 자요'], correctAnswer: '침대에서 자요', category: 'Family' },
  { id: 'l37', koreanText: '저는 학생입니다.', options: ['학교에 다녀요', '회사에 다녀요', '병원에 다녀요', '공장에 다녀요'], correctAnswer: '학교에 다녀요', category: 'Introduction' },
  { id: 'l38', koreanText: '한국어 선생님입니다.', options: ['가르쳐요', '배워요', '읽어요', '써요'], correctAnswer: '가르쳐요', category: 'Work' },
  { id: 'l39', koreanText: '내일 만나요.', options: ['네, 내일 봐요', '네, 어제 봤어요', '네, 지금 봐요', '네, 항상 봐요'], correctAnswer: '네, 내일 봐요', category: 'Greetings' },
  { id: 'l40', koreanText: '감사합니다.', options: ['아니에요', '괜찮아요', '미안해요', '고마워요'], correctAnswer: '아니에요', category: 'Greetings' },
  { id: 'l41', koreanText: '죄송합니다.', options: ['괜찮습니다', '감사합니다', '반갑습니다', '축하합니다'], correctAnswer: '괜찮습니다', category: 'Greetings' },
  { id: 'l42', koreanText: '실례합니다.', options: ['네, 말씀하세요', '네, 가세요', '네, 오세요', '네, 자세요'], correctAnswer: '네, 말씀하세요', category: 'Greetings' },
  { id: 'l43', koreanText: '어디에 사세요?', options: ['서울에 살아요', '서울에 가요', '서울에 와요', '서울에 있어요'], correctAnswer: '서울에 살아요', category: 'Introduction' },
  { id: 'l44', koreanText: '취미가 무엇입니까?', options: ['독서입니다', '학생입니다', '한국입니다', '이름입니다'], correctAnswer: '독서입니다', category: 'Introduction' },
  { id: 'l45', koreanText: '축구를 좋아해요.', options: ['운동을 좋아해요', '공부를 좋아해요', '요리를 좋아해요', '노래를 좋아해요'], correctAnswer: '운동을 좋아해요', category: 'Daily' },
  { id: 'l46', koreanText: '영화를 봐요.', options: ['극장에 가요', '학교에 가요', '병원에 가요', '약국에 가요'], correctAnswer: '극장에 가요', category: 'Daily' },
  { id: 'l47', koreanText: '음악을 들어요.', options: ['라디오를 들어요', '텔레비전을 봐요', '신문을 읽어요', '잡지를 읽어요'], correctAnswer: '라디오를 들어요', category: 'Daily' },
  { id: 'l48', koreanText: '컴퓨터를 해요.', options: ['인터넷을 해요', '게임을 해요', '채팅을 해요', '쇼핑을 해요'], correctAnswer: '인터넷을 해요', category: 'Daily' },
  { id: 'l49', koreanText: '친구를 만나요.', options: ['커피를 마셔요', '밥을 먹어요', '영화를 봐요', '노래를 해요'], correctAnswer: '커피를 마셔요', category: 'Daily' },
  { id: 'l50', koreanText: '집에 가요.', options: ['쉬러 가요', '일하러 가요', '공부하러 가요', '운동하러 가요'], correctAnswer: '쉬러 가요', category: 'Daily' },
  { id: 'l51', koreanText: '빵을 먹어요.', options: ['우유랑 먹어요', '물이랑 먹어요', '커피랑 먹어요', '콜라랑 먹어요'], correctAnswer: '우유랑 먹어요', category: 'Food' },
  { id: 'l52', koreanText: '물을 마셔요.', options: ['시원해요', '따뜻해요', '뜨거워요', '매워요'], correctAnswer: '시원해요', category: 'Food' },
  { id: 'l53', koreanText: '시장에 가요.', options: ['물건을 사러 가요', '공부하러 가요', '일하러 가요', '운동하러 가요'], correctAnswer: '물건을 사러 가요', category: 'Daily' },
  { id: 'l54', koreanText: '백화점에 가요.', options: ['옷을 사러 가요', '책을 사러 가요', '약을 사러 가요', '밥을 사러 가요'], correctAnswer: '옷을 사러 가요', category: 'Daily' },
  { id: 'l55', koreanText: '병원이 어디예요?', options: ['약국 옆이에요', '학교 옆이에요', '은행 옆이에요', '시장 옆이에요'], correctAnswer: '약국 옆이에요', category: 'Directions' },
  { id: 'l56', koreanText: '은행에 가요.', options: ['돈을 찾으러 가요', '돈을 쓰러 가요', '돈을 벌러 가요', '돈을 잃으러 가요'], correctAnswer: '돈을 찾으러 가요', category: 'Daily' },
  { id: 'l57', koreanText: '우체국이 어디입니까?', options: ['건너편에 있어요', '옆에 있어요', '뒤에 있어요', '앞에 있어요'], correctAnswer: '건너편에 있어요', category: 'Directions' },
  { id: 'l58', koreanText: '버스를 타요.', options: ['정류장에서 타요', '역에서 타요', '공항에서 타요', '항구에서 타요'], correctAnswer: '정류장에서 타요', category: 'Transport' },
  { id: 'l59', koreanText: '지하철을 타요.', options: ['지하철역에서 타요', '버스 정류장에서 타요', '기차역에서 타요', '택시 승강장에서 타요'], correctAnswer: '지하철역에서 타요', category: 'Transport' },
  { id: 'l60', koreanText: '택시를 타요.', options: ['빨라요', '느려요', '싸요', '비싸요'], correctAnswer: '빨라요', category: 'Transport' }
];

const EPS_READING_QUESTIONS: ReadingQuestion[] = [
  { id: 'r1', koreanText: '이것은 무엇입니까? (책)', options: ['පොත (Book)', 'පුටුව (Chair)', 'මේසය (Desk)', 'බෑගය (Bag)'], correctAnswer: 'පොත (Book)', category: 'Objects' },
  { id: 'r2', koreanText: '이것은 무엇입니까? (연필)', options: ['පැන්සල (Pencil)', 'මකනය (Eraser)', 'බෝල්පොයින්ට් පෑන (Ballpoint Pen)', 'කතුර (Scissors)'], correctAnswer: 'පැන්සල (Pencil)', category: 'Objects' },
  { id: 'r3', koreanText: '이것은 무엇입니까? (지우개)', options: ['මකනය (Eraser)', 'පැන්සල (Pencil)', 'අඩි කෝදුව (Ruler)', 'ගම් (Glue)'], correctAnswer: 'මකනය (Eraser)', category: 'Objects' },
  { id: 'r4', koreanText: '이것은 무엇입니까? (볼펜)', options: ['බෝල්පොයින්ට් පෑන (Ballpoint Pen)', 'පැන්සල (Pencil)', 'පිහිය (Knife)', 'සටහන් පොත (Notebook)'], correctAnswer: 'බෝල්පොයින්ට් පෑන (Ballpoint Pen)', category: 'Objects' },
  { id: 'r5', koreanText: '이것은 무엇입니까? (가위)', options: ['කතුර (Scissors)', 'පිහිය (Knife)', 'ගම් (Glue)', 'අඩි කෝදුව (Ruler)'], correctAnswer: 'කතුර (Scissors)', category: 'Objects' },
  { id: 'r6', koreanText: '이것은 무엇입니까? (칼)', options: ['පිහිය (Knife)', 'කතුර (Scissors)', 'අඩි කෝදුව (Ruler)', 'ගම් (Glue)'], correctAnswer: 'පිහිය (Knife)', category: 'Objects' },
  { id: 'r7', koreanText: '이것은 무엇입니까? (풀)', options: ['ගම් (Glue)', 'කතුර (Scissors)', 'පිහිය (Knife)', 'අඩි කෝදුව (Ruler)'], correctAnswer: 'ගම් (Glue)', category: 'Objects' },
  { id: 'r8', koreanText: '이것은 무엇입니까? (자)', options: ['අඩි කෝදුව (Ruler)', 'කතුර (Scissors)', 'පිහිය (Knife)', 'ගම් (Glue)'], correctAnswer: 'අඩි කෝදුව (Ruler)', category: 'Objects' },
  { id: 'r9', koreanText: '이것은 무엇입니까? (공책)', options: ['සටහන් පොත (Notebook)', 'පොත (Book)', 'පැන්සල් පෙට්ටිය (Pencil Case)', 'දින දර්ශනය (Calendar)'], correctAnswer: 'සටහන් පොත (Notebook)', category: 'Objects' },
  { id: 'r10', koreanText: '이것은 무엇입니까? (필통)', options: ['පැන්සල් පෙට්ටිය (Pencil Case)', 'සටහන් පොත (Notebook)', 'ඔරලෝසුව (Clock)', 'කණ්ණාඩිය (Mirror)'], correctAnswer: 'පැන්සල් පෙට්ටිය (Pencil Case)', category: 'Objects' },
  { id: 'r11', koreanText: '이것은 무엇입니까? (시계)', options: ['ඔරලෝසුව (Clock)', 'දින දර්ශනය (Calendar)', 'කණ්ණාඩිය (Mirror)', 'පනාව (Comb)'], correctAnswer: 'ඔරලෝසුව (Clock)', category: 'Objects' },
  { id: 'r12', koreanText: '이것은 무엇입니까? (달력)', options: ['දින දර්ශනය (Calendar)', 'ඔරලෝසුව (Clock)', 'කණ්ණාඩිය (Mirror)', 'තුවාය (Towel)'], correctAnswer: 'දින දර්ශනය (Calendar)', category: 'Objects' },
  { id: 'r13', koreanText: '이것은 무엇입니까? (거울)', options: ['කණ්ණාඩිය (Mirror)', 'පනාව (Comb)', 'තුවාය (Towel)', 'සබන් (Soap)'], correctAnswer: 'කණ්ණාඩිය (Mirror)', category: 'Objects' },
  { id: 'r14', koreanText: '이것은 무엇입니까? (빗)', options: ['පනාව (Comb)', 'කණ්ණාඩිය (Mirror)', 'තුවාය (Towel)', 'සබන් (Soap)'], correctAnswer: 'පනාව (Comb)', category: 'Objects' },
  { id: 'r15', koreanText: '이것은 무엇입니까? (수건)', options: ['තුවාය (Towel)', 'සබන් (Soap)', 'දත් බෙහෙත් (Toothpaste)', 'දත් බුරුසුව (Toothbrush)'], correctAnswer: 'තුවාය (Towel)', category: 'Objects' },
  { id: 'r16', koreanText: '이것은 무엇입니까? (비누)', options: ['සබන් (Soap)', 'තුවාය (Towel)', 'දත් බෙහෙත් (Toothpaste)', 'දත් බුරුසුව (Toothbrush)'], correctAnswer: 'සබන් (Soap)', category: 'Objects' },
  { id: 'r17', koreanText: '이것은 무엇입니까? (치약)', options: ['දත් බෙහෙත් (Toothpaste)', 'දත් බුරුසුව (Toothbrush)', 'ෂැම්පු (Shampoo)', 'වැසිකිළි කඩදාසි (Toilet Paper)'], correctAnswer: 'දත් බෙහෙත් (Toothpaste)', category: 'Objects' },
  { id: 'r18', koreanText: '이것은 무엇입니까? (칫솔)', options: ['දත් බුරුසුව (Toothbrush)', 'දත් බෙහෙත් (Toothpaste)', 'ෂැම්පු (Shampoo)', 'වැසිකිළි කඩදාසි (Toilet Paper)'], correctAnswer: 'දත් බුරුසුව (Toothbrush)', category: 'Objects' },
  { id: 'r19', koreanText: '이것은 무엇입니까? (샴푸)', options: ['ෂැම්පු (Shampoo)', 'වැසිකිළි කඩදාසි (Toilet Paper)', 'සබන් (Soap)', 'තුවාය (Towel)'], correctAnswer: 'ෂැම්පු (Shampoo)', category: 'Objects' },
  { id: 'r20', koreanText: '이것은 무엇입니까? (휴지)', options: ['වැසිකිළි කඩදාසි (Toilet Paper)', 'ෂැම්පු (Shampoo)', 'දත් බෙහෙත් (Toothpaste)', 'දත් බුරුසුව (Toothbrush)'], correctAnswer: 'වැසිකිළි කඩදාසි (Toilet Paper)', category: 'Objects' },
  { id: 'r21', koreanText: '다음 그림을 보고 맞는 단어를 고르십시오. (의자)', options: ['පුටුව (Chair)', 'මේසය (Desk)', 'ඇඳ (Bed)', 'අල්මාරිය (Wardrobe)'], correctAnswer: 'පුටුව (Chair)', category: 'Furniture' },
  { id: 'r22', koreanText: '다음 그림을 보고 맞는 단어를 고르십시오. (책상)', options: ['මේසය (Desk)', 'පුටුව (Chair)', 'ඇඳ (Bed)', 'අල්මාරිය (Wardrobe)'], correctAnswer: 'මේසය (Desk)', category: 'Furniture' },
  { id: 'r23', koreanText: '다음 그림을 보고 맞는 단어를 고르십시오. (침대)', options: ['ඇඳ (Bed)', 'පුටුව (Chair)', 'මේසය (Desk)', 'අල්මාරිය (Wardrobe)'], correctAnswer: 'ඇඳ (Bed)', category: 'Furniture' },
  { id: 'r24', koreanText: '다음 그림을 보고 맞는 단어를 고르십시오. (옷장)', options: ['අල්මාරිය (Wardrobe)', 'ඇඳ (Bed)', 'පොත් රාක්කය (Bookshelf)', 'සෝෆා (Sofa)'], correctAnswer: 'අල්මාරිය (Wardrobe)', category: 'Furniture' },
  { id: 'r25', koreanText: '다음 그림을 보고 맞는 단어를 고르십시오. (책장)', options: ['පොත් රාක්කය (Bookshelf)', 'අල්මාරිය (Wardrobe)', 'සෝෆා (Sofa)', 'කෑම මේසය (Dining Table)'], correctAnswer: 'පොත් රාක්කය (Bookshelf)', category: 'Furniture' },
  { id: 'r26', koreanText: '다음 그림을 보고 맞는 단어를 고르십시오. (소파)', options: ['සෝෆා (Sofa)', 'පොත් රාක්කය (Bookshelf)', 'කෑම මේසය (Dining Table)', 'ශීතකරණය (Refrigerator)'], correctAnswer: 'සෝෆා (Sofa)', category: 'Furniture' },
  { id: 'r27', koreanText: '다음 그림을 보고 맞는 단어를 고르십시오. (식탁)', options: ['කෑම මේසය (Dining Table)', 'සෝෆා (Sofa)', 'ශීතකරණය (Refrigerator)', 'රෙදි සෝදන යන්ත්‍රය (Washing Machine)'], correctAnswer: 'කෑම මේසය (Dining Table)', category: 'Furniture' },
  { id: 'r28', koreanText: '다음 그림을 보고 맞는 단어를 고르십시오. (냉장고)', options: ['ශීතකරණය (Refrigerator)', 'රෙදි සෝදන යන්ත්‍රය (Washing Machine)', 'රූපවාහිනිය (Television)', 'වායුසමීකරණය (Air Conditioner)'], correctAnswer: 'ශීතකරණය (Refrigerator)', category: 'Appliances' },
  { id: 'r29', koreanText: '다음 그림을 보고 맞는 단어를 고르십시오. (세탁기)', options: ['රෙදි සෝදන යන්ත්‍රය (Washing Machine)', 'ශීතකරණය (Refrigerator)', 'රූපවාහිනිය (Television)', 'වායුසමීකරණය (Air Conditioner)'], correctAnswer: 'රෙදි සෝදන යන්ත්‍රය (Washing Machine)', category: 'Appliances' },
  { id: 'r30', koreanText: '다음 그림을 보고 맞는 단어를 고르십시오. (텔레비전)', options: ['රූපවාහිනිය (Television)', 'ශීතකරණය (Refrigerator)', 'රෙදි සෝදන යන්ත්‍රය (Washing Machine)', 'වායුසමීකරණය (Air Conditioner)'], correctAnswer: 'රූපවාහිනිය (Television)', category: 'Appliances' },
  { id: 'r31', koreanText: '다음 그림을 보고 맞는 문장을 고르십시오. (밥을 먹습니다)', options: ['බත් කනවා (Eating rice)', 'නිදාගන්නවා (Sleeping)', 'ව්‍යායාම කරනවා (Exercising)', 'පාඩම් කරනවා (Studying)'], correctAnswer: 'බත් කනවා (Eating rice)', category: 'Actions' },
  { id: 'r32', koreanText: '다음 그림을 보고 맞는 문장을 고르십시오. (잠을 잡니다)', options: ['නිදාගන්නවා (Sleeping)', 'බත් කනවා (Eating rice)', 'ව්‍යායාම කරනවා (Exercising)', 'පාඩම් කරනවා (Studying)'], correctAnswer: 'නිදාගන්නවා (Sleeping)', category: 'Actions' },
  { id: 'r33', koreanText: '다음 그림을 보고 맞는 문장을 고르십시오. (운동을 합니다)', options: ['ව්‍යායාම කරනවා (Exercising)', 'නිදාගන්නවා (Sleeping)', 'බත් කනවා (Eating rice)', 'පාඩම් කරනවා (Studying)'], correctAnswer: 'ව්‍යායාම කරනවා (Exercising)', category: 'Actions' },
  { id: 'r34', koreanText: '다음 그림을 보고 맞는 문장을 고르십시오. (공부를 합니다)', options: ['පාඩම් කරනවා (Studying)', 'ව්‍යායාම කරනවා (Exercising)', 'සින්දු කියනවා (Singing)', 'නටනවා (Dancing)'], correctAnswer: 'පාඩම් කරනවා (Studying)', category: 'Actions' },
  { id: 'r35', koreanText: '다음 그림을 보고 맞는 문장을 고르십시오. (노래를 부릅니다)', options: ['සින්දු කියනවා (Singing)', 'නටනවා (Dancing)', 'දුරකථන ඇමතුමක් ගන්නවා (Making a phone call)', 'පිරිසිදු කරනවා (Cleaning)'], correctAnswer: 'සින්දු කියනවා (Singing)', category: 'Actions' },
  { id: 'r36', koreanText: '다음 그림을 보고 맞는 문장을 고르십시오. (춤을 춥니다)', options: ['නටනවා (Dancing)', 'සින්දු කියනවා (Singing)', 'දුරකථන ඇමතුමක් ගන්නවා (Making a phone call)', 'පිරිසිදු කරනවා (Cleaning)'], correctAnswer: 'නටනවා (Dancing)', category: 'Actions' },
  { id: 'r37', koreanText: '다음 그림을 보고 맞는 문장을 고르십시오. (전화를 합니다)', options: ['දුරකථන ඇමතුමක් ගන්නවා (Making a phone call)', 'පිරිසිදු කරනවා (Cleaning)', 'උයනවා (Cooking)', 'සාප්පු සවාරි යනවා (Shopping)'], correctAnswer: 'දුරකථන ඇමතුමක් ගන්නවා (Making a phone call)', category: 'Actions' },
  { id: 'r38', koreanText: '다음 그림을 보고 맞는 문장을 고르십시오. (청소를 합니다)', options: ['පිරිසිදු කරනවා (Cleaning)', 'දුරකථන ඇමතුමක් ගන්නවා (Making a phone call)', 'උයනවා (Cooking)', 'සාප්පු සවාරි යනවා (Shopping)'], correctAnswer: 'පිරිසිදු කරනවා (Cleaning)', category: 'Actions' },
  { id: 'r39', koreanText: '다음 그림을 보고 맞는 문장을 고르십시오. (요리를 합니다)', options: ['උයනවා (Cooking)', 'පිරිසිදු කරනවා (Cleaning)', 'සාප්පු සවාරි යනවා (Shopping)', 'රෙදි සෝදනවා (Doing laundry)'], correctAnswer: 'උයනවා (Cooking)', category: 'Actions' },
  { id: 'r40', koreanText: '다음 그림을 보고 맞는 문장을 고르십시오. (쇼핑을 합니다)', options: ['සාප්පු සවාරි යනවා (Shopping)', 'උයනවා (Cooking)', 'රෙදි සෝදනවා (Doing laundry)', 'රිය පදවනවා (Driving)'], correctAnswer: 'සාප්පු සවාරි යනවා (Shopping)', category: 'Actions' },
  { id: 'r41', koreanText: '빈칸에 들어갈 가장 알맞은 것을 고르십시오. (학교에 가요)', options: ['පාසලට (To school)', 'වෙළඳපොළට (To market)', 'සමාගමට (To company)', 'රෝහලට (To hospital)'], correctAnswer: 'පාසලට (To school)', category: 'Grammar' },
  { id: 'r42', koreanText: '빈칸에 들어갈 가장 알맞은 것을 고르십시오. (시장에 가요)', options: ['වෙළඳපොළට (To market)', 'පාසලට (To school)', 'සමාගමට (To company)', 'රෝහලට (To hospital)'], correctAnswer: 'වෙළඳපොළට (To market)', category: 'Grammar' },
  { id: 'r43', koreanText: '빈칸에 들어갈 가장 알맞은 것을 고르십시오. (회사에 가요)', options: ['සමාගමට (To company)', 'වෙළඳපොළට (To market)', 'පාසලට (To school)', 'රෝහලට (To hospital)'], correctAnswer: 'සමාගමට (To company)', category: 'Grammar' },
  { id: 'r44', koreanText: '빈칸에 들어갈 가장 알맞은 것을 고르십시오. (병원에 가요)', options: ['රෝහලට (To hospital)', 'ෆාමසියට (To pharmacy)', 'බැංකුවට (To bank)', 'තැපැල් කන්තෝරුවට (To post office)'], correctAnswer: 'රෝහලට (To hospital)', category: 'Grammar' },
  { id: 'r45', koreanText: '빈칸에 들어갈 가장 알맞은 것을 고르십시오. (약국에 가요)', options: ['ෆාමසියට (To pharmacy)', 'රෝහලට (To hospital)', 'බැංකුවට (To bank)', 'තැපැල් කන්තෝරුවට (To post office)'], correctAnswer: 'ෆාමසියට (To pharmacy)', category: 'Grammar' },
  { id: 'r46', koreanText: '빈칸에 들어갈 가장 알맞은 것을 고르십시오. (은행에 가요)', options: ['බැංකුවට (To bank)', 'ෆාමසියට (To pharmacy)', 'රෝහලට (To hospital)', 'තැපැල් කන්තෝරුවට (To post office)'], correctAnswer: 'බැංකුවට (To bank)', category: 'Grammar' },
  { id: 'r47', koreanText: '빈칸에 들어갈 가장 알맞은 것을 고르십시오. (우체국에 가요)', options: ['තැපැල් කන්තෝරුවට (To post office)', 'බැංකුවට (To bank)', 'පුස්තකාලයට (To library)', 'උද්‍යානයට (To park)'], correctAnswer: 'තැපැල් කන්තෝරුවට (To post office)', category: 'Grammar' },
  { id: 'r48', koreanText: '빈칸에 들어갈 가장 알맞은 것을 고르십시오. (도서관에 가요)', options: ['පුස්තකාලයට (To library)', 'තැපැල් කන්තෝරුවට (To post office)', 'උද්‍යානයට (To park)', 'දෙපාර්තමේන්තු ගබඩාවට (To department store)'], correctAnswer: 'පුස්තකාලයට (To library)', category: 'Grammar' },
  { id: 'r49', koreanText: '빈칸에 들어갈 가장 알맞은 것을 고르십시오. (공원에 가요)', options: ['උද්‍යානයට (To park)', 'පුස්තකාලයට (To library)', 'දෙපාර්තමේන්තු ගබඩාවට (To department store)', 'වෙළඳපොළට (To market)'], correctAnswer: 'උද්‍යානයට (To park)', category: 'Grammar' },
  { id: 'r50', koreanText: '빈칸에 들어갈 가장 알맞은 것을 고르십시오. (백화점에 가요)', options: ['දෙපාර්තමේන්තු ගබඩාවට (To department store)', 'උද්‍යානයට (To park)', 'පුස්තකාලයට (To library)', 'තැපැල් කන්තෝරුවට (To post office)'], correctAnswer: 'දෙපාර්තමේන්තු ගබඩාවට (To department store)', category: 'Grammar' },
  { id: 'r51', koreanText: '오늘이 무슨 요일입니까?', options: ['월요일입니다', '한 시입니다', '한국입니다', '학생입니다'], correctAnswer: '월요일입니다', category: 'Questions' },
  { id: 'r52', koreanText: '지금 몇 시입니까?', options: ['두 시입니다', '오늘입니다', '내일입니다', '어제입니다'], correctAnswer: '두 시입니다', category: 'Questions' },
  { id: 'r53', koreanText: '날씨가 어떻습니까?', options: ['맑습니다', '좋습니다', '나쁩니다', '춥습니다'], correctAnswer: '맑습니다', category: 'Questions' },
  { id: 'r54', koreanText: '이름이 무엇입니까?', options: ['김철수입니다', '한국입니다', '학생입니다', '회사원입니다'], correctAnswer: '김철수입니다', category: 'Questions' },
  { id: 'r55', koreanText: '고향이 어디입니까?', options: ['서울입니다', '학생입니다', '이름입니다', '취미입니다'], correctAnswer: '서울입니다', category: 'Questions' },
  { id: 'r56', koreanText: '취미가 무엇입니까?', options: ['독서입니다', '이름입니다', '고향입니다', '나이입니다'], correctAnswer: '독서입니다', category: 'Questions' },
  { id: 'r57', koreanText: '가족이 몇 명입니까?', options: ['네 명입니다', '선생님입니다', '친구입니다', '동생입니다'], correctAnswer: '네 명입니다', category: 'Questions' },
  { id: 'r58', koreanText: '생일이 언제입니까?', options: ['오월 십일입니다', '월요일입니다', '아침입니다', '내일입니다'], correctAnswer: '오월 십일입니다', category: 'Questions' },
  { id: 'r59', koreanText: '직업이 무엇입니까?', options: ['의사입니다', '한국입니다', '이름입니다', '나이입니다'], correctAnswer: '의사입니다', category: 'Questions' },
  { id: 'r60', koreanText: '한국에 왜 가고 싶습니까?', options: ['일하러 가고 싶습니다', '놀러 가고 싶습니다', '공부하러 가고 싶습니다', '운동하러 가고 싶습니다'], correctAnswer: '일하러 가고 싶습니다', category: 'Questions' }
];

interface EPSListeningProps {
  onClose: () => void;
}

export default function EPSExam({ onClose }: EPSListeningProps) {
  const [questions, setQuestions] = useState<(ListeningQuestion | ReadingQuestion)[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);
  const [isTimerActive, setIsTimerActive] = useState(false);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [userName, setUserName] = useState('');
  const [replayCooldown, setReplayCooldown] = useState(false);
  const [audioSpeed, setAudioSpeed] = useState(1);
  const [audioVolume, setAudioVolume] = useState(1);
  const [audioStatus, setAudioStatus] = useState<'idle' | 'loading' | 'playing' | 'fallback' | 'error'>('idle');
  const [currentSection, setCurrentSection] = useState<'listening' | 'reading'>('listening');

  // Initialize session
  useEffect(() => {
    try {
      const selectedListening = [...EPS_QUESTIONS]
        .sort(() => 0.5 - Math.random())
        .slice(0, 20)
        .map(q => ({
          ...q,
          options: shuffleArray(q.options)
        }));

      const selectedReading = [...EPS_READING_QUESTIONS]
        .sort(() => 0.5 - Math.random())
        .slice(0, 20)
        .map(q => ({
          ...q,
          options: shuffleArray(q.options)
        }));

      if (selectedListening.length > 0 && selectedReading.length > 0) {
        setQuestions([...selectedListening, ...selectedReading]);
      }
      setCurrentIndex(0);
      setScore(0);
      setIsFinished(false);
      setCurrentSection('listening');
    } catch (error) {
      console.error("Error initializing exam:", error);
    }
  }, []);

  const currentQuestion = questions[currentIndex];

  // Preload next question audio (only for listening section)
  useEffect(() => {
    if (currentSection === 'listening' && currentIndex + 1 < 20 && questions[currentIndex + 1]) {
      preloadKoreanAudio(questions[currentIndex + 1]?.koreanText);
    }
  }, [currentIndex, questions, currentSection]);

  const handlePlayAudio = useCallback(async () => {
    if (!currentQuestion || isAudioPlaying || replayCooldown || currentSection !== 'listening') return;
    
    setIsAudioPlaying(true);
    setAudioStatus('loading');
    setReplayCooldown(true);

    try {
      const result = await speakKorean(currentQuestion.koreanText, {
        speed: audioSpeed,
        volume: audioVolume
      });
      
      if (result === true) {
        setAudioStatus('playing');
      } else if (result === false) {
        setAudioStatus('fallback');
      } else {
        setAudioStatus('error');
      }
    } catch (error) {
      console.error("Audio playback error:", error);
      setAudioStatus('error');
    } finally {
      setIsAudioPlaying(false);
      // Start timer after audio attempt if not already active and not answered
      if (!selectedAnswer) {
        setIsTimerActive(true);
      }
      // Replay cooldown
      setTimeout(() => setReplayCooldown(false), 1500);
    }
  }, [currentQuestion, isAudioPlaying, selectedAnswer, replayCooldown, audioSpeed, audioVolume, currentSection]);

  // Auto-play audio on new question (only for listening)
  useEffect(() => {
    if (currentQuestion && !isFinished && !selectedAnswer) {
      if (currentSection === 'listening') {
        stopAllAudio();
        handlePlayAudio();
      } else {
        setIsTimerActive(true);
      }
      setTimeLeft(60);
    }
  }, [currentIndex, isFinished, currentSection]);

  const finishSession = useCallback(async () => {
    setIsFinished(true);
    setIsTimerActive(false);
    
    if (auth.currentUser) {
      const userRef = doc(db, 'users', auth.currentUser.uid);
      const percentage = (score / questions.length) * 100;
      const status = percentage >= 60 ? 'PASS' : 'FAIL';
      
      try {
        await updateDoc(userRef, {
          examScores: arrayUnion({
            date: new Date().toISOString(),
            score,
            total: questions.length,
            percentage,
            status
          }),
          lastActive: new Date().toISOString()
        });
      } catch (error) {
        console.error("Error saving exam progress:", error);
      }
    }
  }, [score, questions.length]);

  const handleNext = useCallback(() => {
    if (currentIndex + 1 < questions.length) {
      const nextIndex = currentIndex + 1;
      const nextSection = nextIndex >= 20 ? 'reading' : 'listening';
      
      setCurrentSection(nextSection);
      setCurrentIndex(nextIndex);
      setSelectedAnswer(null);
      setIsCorrect(null);
      setTimeLeft(60);
      
      // For reading, timer starts immediately. For listening, it starts after audio.
      setIsTimerActive(nextSection === 'reading');
    } else {
      finishSession();
    }
  }, [currentIndex, questions.length, finishSession]);

  const handleAnswer = useCallback((answer: string) => {
    if (selectedAnswer !== null || !currentQuestion) return;
    
    setSelectedAnswer(answer);
    setIsTimerActive(false);
    
    const correct = answer === currentQuestion?.correctAnswer;
    setIsCorrect(correct);
    if (correct) setScore(s => s + 1);

    // Auto move after 2 seconds
    setTimeout(() => {
      handleNext();
    }, 2000);
  }, [currentQuestion, selectedAnswer, handleNext]);

  // Timer logic
  useEffect(() => {
    if (!isTimerActive || selectedAnswer || isFinished) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleAnswer(''); // Time out
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isTimerActive, selectedAnswer, isFinished, handleAnswer]);

  const generateCertificate = () => {
    try {
      const doc = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4'
      });
      const width = doc.internal.pageSize.getWidth();
    const height = doc.internal.pageSize.getHeight();
    const percentage = (score / questions.length) * 100;
    const isPass = percentage >= 60;

    // Background and Border
    doc.setFillColor(isPass ? 240 : 255, isPass ? 253 : 241, isPass ? 244 : 242); // Light emerald or light red
    doc.rect(0, 0, width, height, 'F');
    
    // Decorative Border
    doc.setDrawColor(isPass ? 16 : 220, isPass ? 185 : 38, isPass ? 129 : 38); // Emerald or Red
    doc.setLineWidth(5);
    doc.rect(10, 10, width - 20, height - 20);
    doc.setLineWidth(1);
    doc.rect(15, 15, width - 30, height - 30);

    // Header Section
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(30);
    doc.setTextColor(isPass ? 16 : 220, isPass ? 185 : 38, isPass ? 129 : 38);
    doc.text(isPass ? 'EPS Korean Exam Certificate' : 'EPS Exam Result', width / 2, 45, { align: 'center' });
    
    doc.setDrawColor(200, 200, 200);
    doc.line(40, 55, width - 40, 55);

    // Content Section
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(16);
    doc.setTextColor(71, 85, 105);
    doc.text(isPass ? 'This is to certify that' : 'Result for', width / 2, 70, { align: 'center' });

    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text(userName || 'Student', width / 2, 85, { align: 'center' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(16);
    doc.setTextColor(71, 85, 105);
    doc.text(isPass ? 'has successfully passed the EPS Korean Proficiency Exam.' : 'has completed the EPS Korean Proficiency Exam.', width / 2, 105, { align: 'center' });

    // Score Box
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(width / 2 - 50, 120, 100, 50, 5, 5, 'FD');
    
    doc.setFontSize(14);
    doc.setTextColor(100, 116, 139);
    doc.text('Total Score', width / 2, 135, { align: 'center' });
    
    doc.setFontSize(20);
    doc.setTextColor(isPass ? 16 : 220, isPass ? 185 : 38, isPass ? 129 : 38);
    doc.text(`${score} / ${questions.length}`, width / 2, 155, { align: 'center' });

    // Percentage and Status
    doc.setFontSize(16);
    doc.setTextColor(71, 85, 105);
    doc.text(`Percentage: ${percentage.toFixed(1)}%`, width / 2, 185, { align: 'center' });
    
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(isPass ? 16 : 220, isPass ? 185 : 38, isPass ? 129 : 38);
    doc.text(`Status: ${isPass ? 'PASS' : 'FAIL'}`, width / 2, 205, { align: 'center' });

    if (!isPass) {
      doc.setFontSize(14);
      doc.setFont('helvetica', 'italic');
      doc.setTextColor(100, 116, 139);
      doc.text('Please try again to improve your score.', width / 2, 220, { align: 'center' });
    }

    // Footer
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(148, 163, 184);
    const dateStr = new Date().toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
    doc.text(`Issued on: ${dateStr}`, width / 2, 250, { align: 'center' });
    doc.text('EPS Korean Learning Platform', width / 2, 260, { align: 'center' });

    const fileName = isPass ? `EPS_Certificate_${(userName || 'Student').replace(/\s+/g, '_')}.pdf` : `EPS_Result_${(userName || 'Student').replace(/\s+/g, '_')}.pdf`;
    doc.save(fileName);
    } catch (error) {
      console.error("Error generating PDF:", error);
      alert("Failed to generate PDF. Please try again or take a screenshot of your result.");
    }
  };

  if (!currentQuestion || questions.length === 0) {
    return (
      <div className="min-h-screen bg-black/95 flex items-center justify-center rounded-[2.5rem] border border-white/5">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin mx-auto" />
          <p className="text-white/60 font-bold animate-pulse">Preparing Exam Questions...</p>
        </div>
      </div>
    );
  }

  if (isFinished) {
    const percentage = (score / questions.length) * 100;
    const isPass = percentage >= 60;

    return (
      <div className="min-h-screen bg-black/95 pt-4 pb-12 px-4 sm:px-8 flex flex-col rounded-[2.5rem] border border-white/5">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="max-w-md mx-auto w-full text-center space-y-8 py-12"
        >
          <div className={`w-24 h-24 rounded-full flex items-center justify-center mx-auto ${isPass ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
            <Trophy size={48} />
          </div>
          <div className="space-y-2">
            <h2 className="text-4xl font-bold text-white">Exam Result</h2>
            <p className="text-white/60">EPS TOPIK Full Exam (Listening & Reading)</p>
          </div>
          
          <div className="space-y-4 bg-white/5 p-8 rounded-[2rem] border border-white/10">
            <div className="space-y-1">
              <div className={`text-6xl font-black ${isPass ? 'text-emerald-400' : 'text-red-400'}`}>
                {score}/{questions.length}
              </div>
              <div className="text-white/40 font-bold uppercase tracking-widest text-sm">Total Score</div>
            </div>
            
            <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
              <motion.div 
                className={`h-full ${isPass ? 'bg-emerald-500' : 'bg-red-500'}`}
                initial={{ width: 0 }}
                animate={{ width: `${percentage}%` }}
              />
            </div>

            <div className="flex justify-between items-center">
              <div className="text-left">
                <div className="text-white/40 text-[10px] font-bold uppercase">Percentage</div>
                <div className="text-xl font-bold text-white">{percentage}%</div>
              </div>
              <div className="text-right">
                <div className="text-white/40 text-[10px] font-bold uppercase">Status</div>
                <div className={`text-xl font-bold ${isPass ? 'text-emerald-400' : 'text-red-400'}`}>
                  {isPass ? 'PASSED' : 'FAILED'}
                </div>
              </div>
            </div>
          </div>

          {!isPass && (
            <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-2xl text-red-400 font-bold">
              You did not pass. Try again.
            </div>
          )}

          <div className="space-y-4">
            <div className="space-y-2 text-left">
              <label className="text-xs font-bold text-white/40 uppercase ml-2">Enter Your Name for Result PDF</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={18} />
                <input
                  type="text"
                  placeholder="Your Full Name"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white focus:border-emerald-500 outline-none transition-all"
                />
              </div>
            </div>
            <button
              onClick={generateCertificate}
              className={`w-full py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg ${isPass ? 'bg-emerald-500 hover:bg-emerald-600 shadow-emerald-500/20' : 'bg-white/10 hover:bg-white/20 shadow-white/5'} text-white`}
            >
              <FileDown size={20} />
              {isPass ? 'Download Certificate (PDF)' : 'Download Result (PDF)'}
            </button>
          </div>

          <div className="flex flex-col gap-3">
            <button
              onClick={() => window.location.reload()}
              className="w-full py-4 bg-white/10 hover:bg-white/20 text-white rounded-2xl font-bold flex items-center justify-center gap-2 transition-all"
            >
              <RotateCcw size={20} />
              Try Again
            </button>
            <button
              onClick={onClose}
              className="w-full py-4 bg-white/5 hover:bg-white/10 text-white rounded-2xl font-bold transition-all"
            >
              Back to Home
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black/95 pt-4 pb-12 px-4 sm:px-8 flex flex-col rounded-[2.5rem] border border-white/5">
      <div className="w-full max-w-3xl mx-auto flex-1 flex flex-col space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="space-y-1 flex-1">
            <div className="flex justify-between items-center text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-1">
              <div className="flex items-center gap-4">
                <span className="bg-white/5 px-3 py-1 rounded-lg border border-white/10 text-white">
                  {currentSection === 'listening' ? 'Section 1: Listening' : 'Section 2: Reading'}
                </span>
                <span>Question {currentIndex + 1} of {questions.length}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className={`flex items-center gap-1 px-3 py-1 rounded-full ${timeLeft < 10 ? 'bg-red-500/20 text-red-400 animate-pulse' : 'bg-white/5 text-white/60'}`}>
                  <Timer size={14} />
                  <span className="font-mono text-sm">{timeLeft}s</span>
                </div>
                <div className="bg-emerald-500/10 text-emerald-400 px-3 py-1 rounded-full text-sm font-bold">
                  Score: {score}
                </div>
              </div>
            </div>
            <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-emerald-500"
                initial={{ width: 0 }}
                animate={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>
          <div className="flex items-center gap-2 ml-6">
            {currentSection === 'listening' && (
              <button 
                onClick={() => stopAllAudio()} 
                className="p-2 hover:bg-white/5 rounded-full text-white/40 hover:text-white transition-colors"
                title="Stop Audio"
              >
                <XCircle size={20} />
              </button>
            )}
            <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full text-white/40 hover:text-white transition-colors">
              <X size={24} />
            </button>
          </div>
        </div>

        {/* Question Card */}
        <div className="bg-zinc-900 border border-white/10 rounded-[2.5rem] p-8 sm:p-12 text-center space-y-8 shadow-2xl relative overflow-hidden flex-1 flex flex-col justify-center">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent" />
          
          {currentSection === 'listening' ? (
            <div className="space-y-6">
              <div className="flex flex-col items-center gap-4">
                <div className="p-8 bg-emerald-500/10 rounded-full text-emerald-400 relative">
                  <Volume2 size={64} className={isAudioPlaying ? 'animate-pulse' : ''} />
                  {isAudioPlaying && (
                    <motion.div 
                      className="absolute inset-0 border-4 border-emerald-500/30 rounded-full"
                      animate={{ scale: [1, 1.3, 1], opacity: [0.3, 0, 0.3] }}
                      transition={{ repeat: Infinity, duration: 1.5 }}
                    />
                  )}
                </div>
                <div className="space-y-2">
                  <h3 className="text-3xl font-bold text-white">
                    {audioStatus === 'loading' ? 'Loading Audio...' : 
                     audioStatus === 'playing' ? 'Listening...' :
                     audioStatus === 'fallback' ? '⚠️ High traffic – using backup voice' :
                     audioStatus === 'error' ? 'Audio Error' : 'Ready'}
                  </h3>
                  <p className="text-white/40 text-sm uppercase tracking-widest font-bold">EPS TOPIK EXAM MODE</p>
                  {audioStatus === 'error' && (
                    <p className="text-red-400 text-xs">Failed to load audio. Please check connection.</p>
                  )}

                  <AnimatePresence>
                    {selectedAnswer && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="mt-6 p-6 bg-white/5 rounded-[2rem] border border-white/10"
                      >
                        <div className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-2">Script</div>
                        <p className="text-2xl font-bold text-emerald-400">
                          {currentQuestion?.koreanText}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              <div className="flex flex-col items-center gap-6">
                <div className="flex justify-center gap-4">
                  <button 
                    onClick={handlePlayAudio}
                    disabled={isAudioPlaying || replayCooldown}
                    className="flex items-center gap-3 px-8 py-4 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white rounded-full font-bold transition-all shadow-xl shadow-emerald-500/20"
                  >
                    {isAudioPlaying ? <Volume2 size={20} className="animate-bounce" /> : <RotateCcw size={20} />}
                    {isAudioPlaying ? 'Playing...' : '🔊 Replay Audio'}
                  </button>
                </div>

                {/* Audio Controls */}
                <div className="flex flex-wrap justify-center items-center gap-8 bg-white/5 p-6 rounded-3xl border border-white/10 w-full max-w-lg">
                  <div className="space-y-3 flex-1 min-w-[150px]">
                    <div className="flex justify-between text-[10px] font-bold text-white/40 uppercase tracking-widest">
                      <span>Volume</span>
                      <span>{Math.round(audioVolume * 100)}%</span>
                    </div>
                    <input 
                      type="range" 
                      min="0" 
                      max="1" 
                      step="0.1" 
                      value={audioVolume}
                      onChange={(e) => setAudioVolume(parseFloat(e.target.value))}
                      className="w-full accent-emerald-500 h-1 bg-white/10 rounded-full appearance-none cursor-pointer"
                    />
                  </div>

                  <div className="space-y-3">
                    <div className="text-[10px] font-bold text-white/40 uppercase tracking-widest text-center">Speed</div>
                    <div className="flex gap-2">
                      {[0.8, 1, 1.2].map(speed => (
                        <button
                          key={speed}
                          onClick={() => setAudioSpeed(speed)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${audioSpeed === speed ? 'bg-emerald-500 text-white' : 'bg-white/5 text-white/40 hover:text-white'}`}
                        >
                          {speed}x
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-8">
              <div className="space-y-4">
                <h3 className="text-2xl font-bold text-white/60 uppercase tracking-widest">Reading Section</h3>
                <div className="p-12 bg-white/5 rounded-[2rem] border border-white/10">
                  <p className="text-4xl sm:text-6xl font-black text-white leading-relaxed">
                    {currentQuestion?.koreanText}
                  </p>
                </div>
                <p className="text-white/40 text-sm font-bold uppercase tracking-widest">Choose the correct answer</p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8">
            {currentQuestion?.options?.map((option, idx) => {
              const isSelected = selectedAnswer === option;
              const isCorrectOption = option === currentQuestion?.correctAnswer;
              
              let buttonClass = "p-8 text-left rounded-3xl border-2 transition-all font-bold text-xl relative overflow-hidden ";
              if (selectedAnswer) {
                if (isCorrectOption) {
                  buttonClass += "border-emerald-500 bg-emerald-500/10 text-emerald-400";
                } else if (isSelected) {
                  buttonClass += "border-red-500 bg-red-500/10 text-red-400";
                } else {
                  buttonClass += "border-white/5 bg-white/5 text-white/10";
                }
              } else {
                buttonClass += "border-white/10 bg-white/5 hover:bg-white/10 text-white hover:border-emerald-500/50 active:scale-[0.98]";
              }

              return (
                <button
                  key={idx}
                  onClick={() => handleAnswer(option)}
                  disabled={selectedAnswer !== null}
                  className={buttonClass}
                >
                  <div className="flex items-center justify-between relative z-10">
                    <div className="flex items-center gap-4">
                      <span className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-sm">{idx + 1}</span>
                      <span>{option}</span>
                    </div>
                    {selectedAnswer && isCorrectOption && <CheckCircle2 size={24} />}
                    {selectedAnswer && isSelected && !isCorrectOption && <XCircle size={24} />}
                  </div>
                </button>
              );
            })}
          </div>

          {timeLeft === 0 && !selectedAnswer && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center gap-2 text-red-400 font-bold"
            >
              <AlertCircle size={32} />
              <p className="text-xl">Time's Up! Moving to next...</p>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
