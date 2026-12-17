import { useState } from "react";
import {
    ChevronLeft,
    ChevronRight,
    CalendarDays,
    Clock,
    MapPin,
    Bell,
    BriefcaseBusiness
} from "lucide-react";

import "./Planning.css";

const events = [
    {
        id: 1,
        title: "Amazon - Software Development Intern",
        description: "Technical interview",
        date: "2026-12-18",
        time: "11:00 AM",
        type: "interview"
    },
    {
        id: 2,
        title: "Flipkart - Frontend Developer Intern",
        description: "Follow up with recruiter",
        date: "2026-12-18",
        time: "02:00 PM",
        type: "followup"
    },
    {
        id: 3,
        title: "Fregga Labs",
        description: "Submit assessment",
        date: "2026-12-20",
        time: "11:59 PM",
        type: "deadline"
    },
    {
        id: 4,
        title: "Microsoft - Software Engineer Intern",
        description: "Application shortlisted",
        date: "2026-12-21",
        time: "10:00 AM",
        type: "shortlisted"
    },
    {
        id: 5,
        title: "Google - STEP Intern",
        description: "Application submitted",
        date: "2026-12-22",
        time: "09:30 AM",
        type: "applied"
    },
    {
        id: 6,
        title: "Amazon - Software Development Intern",
        description: "Follow up after interview",
        date: "2026-12-24",
        time: "12:00 PM",
        type: "followup"
    }
];

const Planning = () => {
    const today = new Date();

    const [currentMonth, setCurrentMonth] = useState(
        new Date(today.getFullYear(), today.getMonth(), 1)
    );

    const [selectedDate, setSelectedDate] = useState(
        today.toISOString().split("T")[0]
    );

    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    // Monday-first calendar
    const startingDay = (firstDay + 6) % 7;

    const monthName = currentMonth.toLocaleDateString("en-IN", {
        month: "long",
        year: "numeric"
    });

    const changeMonth = (direction) => {
        setCurrentMonth(
            new Date(year, month + direction, 1)
        );
    };

    const formatDate = (date) => {
        const d = new Date(`${date}T00:00:00`);

        return d.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    };

    const selectedEvents = events.filter(
        event => event.date === selectedDate
    );

    const monthEvents = events.filter(event => {
        const eventDate = new Date(`${event.date}T00:00:00`);

        return (
            eventDate.getMonth() === month &&
            eventDate.getFullYear() === year
        );
    });

    const getEventsForDate = (date) =>
        events.filter(event => event.date === date);

    const getTypeIcon = (type) => {
        switch (type) {
            case "interview":
                return <BriefcaseBusiness size={17} />;
            case "followup":
                return <Bell size={17} />;
            case "deadline":
                return <Clock size={17} />;
            case "shortlisted":
                return <CalendarDays size={17} />;
            default:
                return <BriefcaseBusiness size={17} />;
        }
    };

    const calendarDays = [];

    for (let i = 0; i < startingDay; i++) {
        calendarDays.push(null);
    }

    for (let day = 1; day <= daysInMonth; day++) {
        calendarDays.push(day);
    }

    return (
        <div className="planning-page">

            {/* HEADING */}

            <div className="planning-heading">
                <div>
                    <h1>My Planning</h1>
                    <p>Keep track of important dates, interviews and reminders.</p>
                </div>
            </div>

            {/* MAIN LAYOUT */}

            <div className="planning-layout">

                {/* LEFT: TIMELINE */}

                <section className="timeline-section">

                    <div className="planning-section-heading">
                        <div>
                            <h2>Activity Timeline</h2>
                            <p>
    {year < today.getFullYear() ||
    (year === today.getFullYear() && month < today.getMonth())
        ? "Your past career activities"
        : year > today.getFullYear() ||
          (year === today.getFullYear() && month > today.getMonth())
        ? "Your upcoming career activities"
        : "Your career activities this month"}
</p>
                        </div>
                    </div>

                    <div className={`timeline ${monthEvents.length === 0 ? "no-timeline-events" : ""}`}>
                        
                        {monthEvents.length > 0 ? (
                            monthEvents
                                .slice()
                                .sort((a, b) => a.date.localeCompare(b.date))
                                .map(event => (
                                    <div className="timeline-item" key={event.id}>

                                        <div className={`timeline-marker ${event.type}`}>
                                            {getTypeIcon(event.type)}
                                        </div>

                                        <div className="timeline-content">

                                            <span className="timeline-date">
                                                {formatDate(event.date)}
                                            </span>

                                            <h3>{event.title}</h3>

                                            <p>{event.description}</p>

                                            <div className="timeline-time">
                                                <Clock size={13} />
                                                {event.time}
                                            </div>

                                        </div>

                                    </div>
                                ))
                        ) : (
                            <div className="timeline-empty">
                                No activities scheduled for this month.
                            </div>
                        )}

                    </div>

                </section>

                {/* RIGHT: CALENDAR */}

                <section className="calendar-section">

                    <div className="calendar-header">

                        <div>
                            <h2>Calendar</h2>
                            <p>{monthName}</p>
                        </div>

                        <div className="calendar-navigation">
                            <button onClick={() => changeMonth(-1)}>
                                <ChevronLeft size={19} />
                            </button>

                            <button onClick={() => changeMonth(1)}>
                                <ChevronRight size={19} />
                            </button>
                        </div>

                    </div>

                    {/* CALENDAR GRID */}

                    <div className="calendar-grid">

                        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(day => (
                            <div className="calendar-weekday" key={day}>
                                {day}
                            </div>
                        ))}

                        {calendarDays.map((day, index) => {

                            if (!day) {
                                return (
                                    <div
                                        className="calendar-day empty"
                                        key={`empty-${index}`}
                                    />
                                );
                            }

                            const dateString =
                                `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

                            const dayEvents = getEventsForDate(dateString);

                            const isToday =
                                dateString === today.toLocaleDateString("en-CA");

                            const isSelected = dateString === selectedDate;

                            return (
                                <button
                                    key={dateString}
                                    className={`calendar-day
                                        ${isToday ? "today" : ""}
                                        ${isSelected ? "selected" : ""}
                                    `}
                                    onClick={() => setSelectedDate(dateString)}
                                >

                                    <span>{day}</span>

                                    <div className="calendar-dots">
                                        {dayEvents.slice(0, 3).map(event => (
                                            <span
                                                key={event.id}
                                                className={`calendar-dot ${event.type}`}
                                            />
                                        ))}
                                    </div>

                                </button>
                            );
                        })}

                    </div>

                    {/* CALENDAR LEGEND */}

                    <div className="calendar-legend">
                        <span><i className="legend-dot applied"></i> Applied</span>
                        <span><i className="legend-dot interview"></i> Interview</span>
                        <span><i className="legend-dot deadline"></i> Deadline</span>
                        <span><i className="legend-dot followup"></i> Follow-up</span>
                    </div>

                    {/* SELECTED DATE EVENTS */}

                    <div className="selected-date-events">

                        <h3>{formatDate(selectedDate)}</h3>

                        {selectedEvents.length > 0 ? (
                            selectedEvents.map(event => (
                                <div className="selected-event" key={event.id}>

                                    <div className={`selected-event-icon ${event.type}`}>
                                        {getTypeIcon(event.type)}
                                    </div>

                                    <div>
                                        <h4>{event.title}</h4>
                                        <p>{event.description}</p>
                                        <span>
                                            <Clock size={12} />
                                            {event.time}
                                        </span>
                                    </div>

                                </div>
                            ))
                        ) : (
                            <p className="no-events">
                                No events scheduled for this date.
                            </p>
                        )}

                    </div>

                </section>

            </div>

        </div>
    );
};

export default Planning;