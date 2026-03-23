import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Plus, X, Clock, Calendar as CalendarIcon } from 'lucide-react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths, startOfWeek, endOfWeek } from 'date-fns';

interface Event {
  id: string;
  title: string;
  description: string;
  date: Date;
  time: string;
  color: string;
}

const Calendar: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [events, setEvents] = useState<Event[]>([]);
  const [showEventDialog, setShowEventDialog] = useState(false);
  const [newEvent, setNewEvent] = useState({
    title: '',
    description: '',
    time: '12:00',
    color: '#3b82f6',
  });

  const colors = [
    { name: 'Blue', value: '#3b82f6' },
    { name: 'Red', value: '#ef4444' },
    { name: 'Green', value: '#10b981' },
    { name: 'Yellow', value: '#f59e0b' },
    { name: 'Purple', value: '#8b5cf6' },
    { name: 'Pink', value: '#ec4899' },
  ];

  // Load events from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('calendar-events');
    if (stored) {
      const parsed = JSON.parse(stored);
      const eventsWithDates = parsed.map((e: any) => ({
        ...e,
        date: new Date(e.date),
      }));
      setEvents(eventsWithDates);
    }
  }, []);

  // Save events to localStorage
  useEffect(() => {
    localStorage.setItem('calendar-events', JSON.stringify(events));
  }, [events]);

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const calendarStart = startOfWeek(monthStart);
  const calendarEnd = endOfWeek(monthEnd);
  const calendarDays = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

  const handlePrevMonth = () => {
    setCurrentDate(subMonths(currentDate, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(addMonths(currentDate, 1));
  };

  const handleToday = () => {
    const today = new Date();
    setCurrentDate(today);
    setSelectedDate(today);
  };

  const handleDateClick = (date: Date) => {
    setSelectedDate(date);
  };

  const handleAddEvent = () => {
    if (!newEvent.title.trim()) return;

    const event: Event = {
      id: `event-${Date.now()}`,
      title: newEvent.title,
      description: newEvent.description,
      date: selectedDate,
      time: newEvent.time,
      color: newEvent.color,
    };

    setEvents([...events, event]);
    setShowEventDialog(false);
    setNewEvent({
      title: '',
      description: '',
      time: '12:00',
      color: '#3b82f6',
    });
  };

  const handleDeleteEvent = (id: string) => {
    setEvents(events.filter((e) => e.id !== id));
  };

  const getEventsForDate = (date: Date) => {
    return events.filter((event) => isSameDay(event.date, date));
  };

  const selectedDateEvents = getEventsForDate(selectedDate).sort((a, b) =>
    a.time.localeCompare(b.time)
  );

  return (
    <div className="flex flex-col md:flex-row h-full bg-theme-background text-white overflow-hidden">
      {/* Main Calendar */}
      <div className="flex-1 flex flex-col p-3 md:p-6 min-h-0">
        {/* Header */}
        <div className="flex items-center justify-between mb-3 md:mb-6 flex-shrink-0">
          <div className="flex items-center gap-2 md:gap-4">
            <h2 className="text-lg md:text-2xl font-bold">
              {format(currentDate, 'MMMM yyyy')}
            </h2>
            <button
              onClick={handleToday}
              className="px-2 md:px-3 py-1 bg-theme-primary hover:bg-theme-secondary rounded transition-colors text-xs md:text-sm"
            >
              Today
            </button>
          </div>
          <div className="flex items-center gap-1 md:gap-2">
            <button
              onClick={handlePrevMonth}
              className="p-1.5 md:p-2 hover:bg-theme-surface rounded transition-colors"
            >
              <ChevronLeft size={18} className="md:w-5 md:h-5" />
            </button>
            <button
              onClick={handleNextMonth}
              className="p-1.5 md:p-2 hover:bg-theme-surface rounded transition-colors"
            >
              <ChevronRight size={18} className="md:w-5 md:h-5" />
            </button>
          </div>
        </div>

        {/* Calendar Grid */}
        <div className="flex-1 bg-theme-surface rounded-lg overflow-hidden min-h-0">
          {/* Weekday Headers */}
          <div className="grid grid-cols-7 bg-theme-border border-b border-theme-border">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
              <div
                key={day}
                className="p-1.5 md:p-3 text-center text-xs md:text-sm font-semibold text-theme-text"
              >
                <span className="hidden sm:inline">{day}</span>
                <span className="sm:hidden">{day[0]}</span>
              </div>
            ))}
          </div>

          {/* Calendar Days */}
          <div className="grid grid-cols-7 auto-rows-fr h-full">
            {calendarDays.map((day, index) => {
              const dayEvents = getEventsForDate(day);
              const isSelected = isSameDay(day, selectedDate);
              const isToday = isSameDay(day, new Date());
              const isCurrentMonth = isSameMonth(day, currentDate);

              return (
                <button
                  key={index}
                  onClick={() => handleDateClick(day)}
                  className={`border border-theme-border p-1 md:p-2 text-left transition-colors hover:bg-theme-border ${
                    !isCurrentMonth ? 'opacity-40' : ''
                  } ${isSelected ? 'bg-theme-border ring-1 md:ring-2 ring-blue-500' : ''}`}
                >
                  <div
                    className={`text-xs md:text-sm font-medium mb-0.5 md:mb-1 ${
                      isToday ? 'text-blue-400' : 'text-theme-text'
                    }`}
                  >
                    {format(day, 'd')}
                  </div>
                  <div className="space-y-0.5 md:space-y-1 hidden sm:block">
                    {dayEvents.slice(0, 2).map((event) => (
                      <div
                        key={event.id}
                        className="text-xs px-1 py-0.5 rounded truncate"
                        style={{ backgroundColor: event.color + '40' }}
                      >
                        {event.title}
                      </div>
                    ))}
                    {dayEvents.length > 2 && (
                      <div className="text-xs text-theme-text-secondary">
                        +{dayEvents.length - 2} more
                      </div>
                    )}
                  </div>
                  {dayEvents.length > 0 && (
                    <div className="sm:hidden w-1 h-1 bg-blue-500 rounded-full mt-0.5"></div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Sidebar - Selected Date Events */}
      <div className="w-full md:w-80 bg-theme-surface border-t md:border-l md:border-t-0 border-theme-border flex flex-col flex-shrink-0 max-h-64 md:max-h-none">
        {/* Sidebar Header */}
        <div className="p-4 border-b border-theme-border">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">
              {format(selectedDate, 'MMMM d, yyyy')}
            </h3>
            <button
              onClick={() => setShowEventDialog(true)}
              className="p-2 bg-theme-primary hover:bg-theme-secondary rounded transition-colors"
              title="Add Event"
            >
              <Plus size={18} />
            </button>
          </div>
          <div className="text-sm text-theme-text-secondary">
            {selectedDateEvents.length === 0
              ? 'No events'
              : `${selectedDateEvents.length} event${selectedDateEvents.length > 1 ? 's' : ''}`}
          </div>
        </div>

        {/* Events List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {selectedDateEvents.map((event) => (
            <div
              key={event.id}
              className="bg-theme-border rounded-lg p-3 border-l-4"
              style={{ borderColor: event.color }}
            >
              <div className="flex items-start justify-between mb-2">
                <h4 className="font-medium">{event.title}</h4>
                <button
                  onClick={() => handleDeleteEvent(event.id)}
                  className="text-theme-text-secondary hover:text-red-400 transition-colors"
                >
                  <X size={16} />
                </button>
              </div>
              <div className="flex items-center gap-2 text-sm text-theme-text-secondary mb-2">
                <Clock size={14} />
                <span>{event.time}</span>
              </div>
              {event.description && (
                <p className="text-sm text-theme-text">{event.description}</p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Add Event Dialog */}
      {showEventDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-theme-surface rounded-lg p-6 w-96 border border-theme-border">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">New Event</h3>
              <button
                onClick={() => setShowEventDialog(false)}
                className="text-theme-text-secondary hover:text-white transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4">
              {/* Date Display */}
              <div className="flex items-center gap-2 text-sm text-theme-text-secondary">
                <CalendarIcon size={16} />
                <span>{format(selectedDate, 'MMMM d, yyyy')}</span>
              </div>

              {/* Title */}
              <div>
                <label className="block text-sm font-medium mb-2">Title</label>
                <input
                  type="text"
                  value={newEvent.title}
                  onChange={(e) =>
                    setNewEvent({ ...newEvent, title: e.target.value })
                  }
                  placeholder="Event title..."
                  className="w-full px-3 py-2 bg-theme-border border border-theme-border rounded text-theme-text focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Time */}
              <div>
                <label className="block text-sm font-medium mb-2">Time</label>
                <input
                  type="time"
                  value={newEvent.time}
                  onChange={(e) =>
                    setNewEvent({ ...newEvent, time: e.target.value })
                  }
                  className="w-full px-3 py-2 bg-theme-border border border-theme-border rounded text-theme-text focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  Description (optional)
                </label>
                <textarea
                  value={newEvent.description}
                  onChange={(e) =>
                    setNewEvent({ ...newEvent, description: e.target.value })
                  }
                  placeholder="Event description..."
                  rows={3}
                  className="w-full px-3 py-2 bg-theme-border border border-theme-border rounded text-theme-text focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>

              {/* Color */}
              <div>
                <label className="block text-sm font-medium mb-2">Color</label>
                <div className="flex gap-2">
                  {colors.map((color) => (
                    <button
                      key={color.value}
                      onClick={() =>
                        setNewEvent({ ...newEvent, color: color.value })
                      }
                      className={`w-8 h-8 rounded border-2 transition-all ${
                        newEvent.color === color.value
                          ? 'border-white scale-110'
                          : 'border-theme-border hover:scale-105'
                      }`}
                      style={{ backgroundColor: color.value }}
                      title={color.name}
                    />
                  ))}
                </div>
              </div>

              {/* Buttons */}
              <div className="flex gap-2 pt-2">
                <button
                  onClick={handleAddEvent}
                  disabled={!newEvent.title.trim()}
                  className="flex-1 px-4 py-2 bg-theme-primary hover:bg-theme-secondary disabled:bg-theme-border disabled:cursor-not-allowed rounded transition-colors"
                >
                  Add Event
                </button>
                <button
                  onClick={() => setShowEventDialog(false)}
                  className="px-4 py-2 bg-theme-border hover:bg-gray-600 rounded transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Calendar;
