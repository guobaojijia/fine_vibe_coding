import './MoodCalendar.css';
import { useState, useEffect } from 'react';
import dayjs from 'dayjs';

function MoodCalendar() {
  const [currentDate, setCurrentDate] = useState(dayjs());
  const [selectedDate, setSelectedDate] = useState(dayjs());
  const [moodData, setMoodData] = useState(new Map());
  const [showMoodModal, setShowMoodModal] = useState(false);
  const [selectedMood, setSelectedMood] = useState<number | null>(null);

  // 心情映射
  const moodMap: Record<number, { name: string; label: string }> = {
    1: { name: 'cry', label: '哭哭' },
    2: { name: 'sad', label: '伤心' },
    3: { name: 'angry', label: '生气' },
    4: { name: 'relax', label: '轻松' },
    5: { name: 'pleasure', label: '愉悦' },
    6: { name: 'surprise', label: '惊喜' },
    7: { name: 'happy', label: '开心' },
    8: { name: 'excited', label: '狂喜' }
  };

  useEffect(() => {
    // 从 localStorage 加载数据
    const savedData = localStorage.getItem('moodData');
    if (savedData) {
      const parsedData = new Map(JSON.parse(savedData));
      setMoodData(parsedData);
    }
  }, []);

  useEffect(() => {
    // 保存数据到 localStorage
    localStorage.setItem('moodData', JSON.stringify(Array.from(moodData.entries())));
  }, [moodData]);

  const monthStart = currentDate.startOf('month');
  const monthEnd = currentDate.endOf('month');
  const startDate = monthStart.startOf('week');
  const endDate = monthEnd.endOf('week');

  const weeks = [];
  let day = startDate;

  while (day <= endDate) {
    const week = [];
    for (let i = 0; i < 7; i++) {
      week.push(day);
      day = day.add(1, 'day');
    }
    weeks.push(week);
  }

  const getMoodColor = (moodValue: number) => {
    const moodColors: Record<number, string> = {
      1: '#FB8285', // cry 哭哭
      2: '#FB83F7', // sad 伤心  
      3: '#4FB2FF', // angry 生气
      4: '#48FBD2', // relax 轻松
      5: '#5DFA60', // pleasure 愉悦
      6: '#81F9FF', // surprise 惊喜
      7: '#FB8285', // happy 开心
      8: '#FB83F7', // excited 狂喜
    };
    return moodColors[moodValue] || '#E1ECEE';
  };

  const getMoodImage = (moodValue: number, type: 'show' | 'select' = 'show') => {
    const moodName = moodMap[moodValue]?.name;
    if (!moodName) return '';
    
    const folder = type === 'select' ? 'moods-select' : 'moods-show';
    const filename = moodName === 'excited' ? 'so-happy' : moodName;
    return `/src/assets/${folder}/${filename}.png`;
  };

  // const handlePrevMonth = () => {
  //   setCurrentDate(currentDate.subtract(1, 'month'));
  // };

  // const handleNextMonth = () => {
  //   setCurrentDate(currentDate.add(1, 'month'));
  // };

  const handleDateClick = (date: dayjs.Dayjs) => {
    setSelectedDate(date);
    setShowMoodModal(true);
    setSelectedMood(null);
  };

  const handleMoodSelect = (moodValue: number) => {
    setSelectedMood(moodValue);
  };

  const handleSaveMood = () => {
    if (selectedMood !== null) {
      const dateKey = selectedDate.format('YYYY-MM-DD');
      const newMoodData = new Map(moodData);
      newMoodData.set(dateKey, selectedMood);
      setMoodData(newMoodData);
      setShowMoodModal(false);
    }
  };

  const handleCloseModal = () => {
    setShowMoodModal(false);
    setSelectedMood(null);
  };

  const handleToday = () => {
    setCurrentDate(dayjs());
    setSelectedDate(dayjs());
  };

  const isToday = (date: dayjs.Dayjs) => {
    return date.isSame(dayjs(), 'day');
  };

  const isCurrentMonth = (date: dayjs.Dayjs) => {
    return date.isSame(currentDate, 'month');
  };

  const getMoodForDate = (date: dayjs.Dayjs) => {
    const dateKey = date.format('YYYY-MM-DD');
    return moodData.get(dateKey);
  };

  return (
    <div className="mood-calendar">
      {/* 顶部导航 */}
      <div className="calendar-header">
        <div className="month-selector">
          <span className="year">{currentDate.format('YYYY')}</span>
          <span className="month">{currentDate.format('MMMM')}</span>
          <button className="today-btn" onClick={handleToday}>
            Today
          </button>
        </div>
        <span className="subtitle">为你的每日心情盖戳～</span>
      </div>

      {/* 心情曲线 */}
      <div className="mood-chart">
        <div className="chart-title">近 7 天心情曲线</div>
        <div className="chart-content">
          <div className="chart-line-container">
            <svg className="chart-line" viewBox="0 0 232 49" preserveAspectRatio="none">
              {(() => {
                const last7Days = Array.from({ length: 7 }, (_, index) => {
                  const date = dayjs().subtract(6 - index, 'day');
                  const mood = moodData.get(date.format('YYYY-MM-DD')) || 4;
                  return {
                    x: (index / 6) * 232,
                    y: 49 - ((mood / 8) * 49),
                    mood,
                    date: date.format('MM-DD')
                  };
                });

                const linePath = last7Days.map((point, index) => {
                  if (index === 0) {
                    return `M ${point.x} ${point.y}`;
                  }
                  return `L ${point.x} ${point.y}`;
                }).join(' ');

                return (
                  <>
                    {/* 背景网格线 */}
                    <g className="grid-lines">
                      {Array.from({ length: 5 }, (_, i) => (
                        <line
                          key={i}
                          x1="0"
                          y1={(i / 4) * 49}
                          x2="232"
                          y2={(i / 4) * 49}
                          stroke="#E1ECEE"
                          strokeWidth="1"
                        />
                      ))}
                    </g>
                    
                    {/* 折线 */}
                    <path
                      d={linePath}
                      fill="none"
                      stroke="#4FB2FF"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    
                    {/* 数据点 */}
                    {last7Days.map((point, index) => (
                      <circle
                        key={index}
                        cx={point.x}
                        cy={point.y}
                        r="4"
                        fill={getMoodColor(point.mood)}
                        stroke="white"
                        strokeWidth="2"
                      />
                    ))}
                    
                    {/* 日期标签 */}
                    <g className="date-labels">
                      {last7Days.map((point, index) => (
                        <text
                          key={index}
                          x={point.x}
                          y="49"
                          textAnchor="middle"
                          fontSize="8"
                          fill="#648A91"
                          fontFamily="'Roboto', sans-serif"
                        >
                          {point.date}
                        </text>
                      ))}
                    </g>
                  </>
                );
              })()}
            </svg>
          </div>
        </div>
      </div>

      {/* 星期表头 */}
      <div className="weekdays">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
          <div key={day} className="weekday">
            {day}
          </div>
        ))}
      </div>

      {/* 日期网格 */}
      <div className="calendar-grid">
        {weeks.map((week, weekIndex) => (
          <div key={weekIndex} className="week-row">
            {week.map((date, dayIndex) => {
              const mood = getMoodForDate(date);
              const isCurrent = isCurrentMonth(date);
              const isSelected = selectedDate.isSame(date, 'day');
              const isTodayFlag = isToday(date);
              
              return (
                <div
                  key={dayIndex}
                  className={`date-cell ${!isCurrent ? 'other-month' : ''} ${isSelected ? 'selected' : ''} ${isTodayFlag ? 'today' : ''}`}
                  onClick={() => handleDateClick(date)}
                >
                  <div className="date-number">
                    {date.date()}
                  </div>
                  {mood && (
                    <img 
                      src={getMoodImage(mood, 'show')}
                      alt={moodMap[mood]?.label}
                      className="mood-indicator-image"
                    />
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {/* 心情选择弹窗 */}
      {showMoodModal && (
        <div className="mood-modal-overlay" onClick={handleCloseModal}>
          <div className="mood-modal" onClick={(e) => e.stopPropagation()}>
            <h3>选择今天的心情</h3>
            <div className="mood-options">
              {Object.entries(moodMap).map(([value, mood]) => (
                    <div
                      key={value}
                      className={`mood-option ${selectedMood == parseInt(value) ? 'selected' : ''}`}
                      onClick={() => handleMoodSelect(parseInt(value))}
                    >
                      <img 
                        src={getMoodImage(parseInt(value), 'select')}
                        alt={mood.label}
                        className="mood-select-image"
                      />
                      <span>{mood.label}</span>
                    </div>
                  ))}
            </div>
            <div className="modal-actions">
              <button className="cancel-btn" onClick={handleCloseModal}>
                取消
              </button>
              <button 
                className={`save-btn ${selectedMood !== null ? 'active' : ''}`}
                onClick={handleSaveMood}
                disabled={selectedMood === null}
              >
                保存
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MoodCalendar;