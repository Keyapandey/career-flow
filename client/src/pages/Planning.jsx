import { useEffect, useState } from "react";
import { api } from "../api.js";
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

const TYPE = {
    Applied: "applied",
    Shortlisted: "shortlisted",
    Interview: "interview",
    Selected: "selected",
    Rejected: "rejected"
};

const DESCRIPTION = {
    Applied: "Application submitted",
    Shortlisted: "Application shortlisted",
    Interview: "Interview stage",
    Selected: "Selected",
    Rejected: "Application rejected"
};

// Turns the user's applications into calendar events
const buildEvents = (applications) => {
    const events = [];

    applications.forEach((app) => {
        const title = `${app.company} - ${app.role}`;

        // One event for every status change
        app.history.forEach((entry) => {
            const when = new Date(entry.date);
            const note = entry.note && entry.note !== "Application created" ? ` · ${entry.note}` : "";

            events.push({
                id: `${app._id}-${entry._id}`,
                title,
                description: `${DESCRIPTION[entry.status] || entry.status}${note}`,
                date: when.toLocaleDateString("en-CA"),
                time: when.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }),
                at: when.getTime(),
                type: TYPE[entry.status] || "applied"
            });
        });

        // Follow-up date set in Applications
        const finished = ["Selected", "Rejected"].includes(app.status);

        if (app.nextStepDate && !finished) {
            const date = app.nextStepDate.slice(0, 10);

            events.push({
                id: `${app._id}-next`,
                title,
                description: app.nextStep || "Follow up",
                date,
                time: "All day",
                at: new Date(`${date}T00:00:00`).getTime(),
                type: "followup"
            });
        }
    });

    return events;
};

const Planning = () => {
    const today = new Date();

    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [preferences, setPreferences] = useState({
    weekStart: "Monday",
    dateFormat: "DD/MM/YYYY"
});

    useEffect(() => {
        api("/applications")
            .then(setApplications)
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));
    }, []);
    useEffect(() => {
    api("/settings")
        .then((settings) => {
            setPreferences({
                weekStart: settings.weekStart || "Monday",
                dateFormat: settings.dateFormat || "DD/MM/YYYY"
            });
        })
        .catch((err) => console.error("Could not load calendar preferences:", err));
}, []);

    const events = buildEvents(applications);

    const [currentMonth, setCurrentMonth] = useState(
        new Date(today.getFullYear(), today.getMonth(), 1)
    );

    const [selectedDate, setSelectedDate] = useState(
        today.toLocaleDateString("en-CA")
    );

    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();

   const firstDay = new Date(year, month, 1).getDay();
const daysInMonth = new Date(year, month + 1, 0).getDate();

// Dynamically calculate the first calendar column
const startingDay =
    preferences.weekStart === "Sunday"
        ? firstDay
        : (firstDay + 6) % 7;

const weekdays =
    preferences.weekStart === "Sunday"
        ? ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
        : ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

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
    if (!date) return "";

    const d = new Date(`${date}T00:00:00`);

    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();

    switch (preferences.dateFormat) {
        case "MM/DD/YYYY":
            return `${month}/${day}/${year}`;

        case "DD/MM/YYYY":
        default:
            return `${day}/${month}/${year}`;
    }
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
                            {loading && <p className="note">Loading your activity...</p>}
                            {error && <p className="form-error">{error}</p>}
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
                                .sort((a, b) => a.at - b.at)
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

                        {weekdays.map(day => (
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
                        <span><i className="legend-dot shortlisted"></i> Shortlisted</span>
                        <span><i className="legend-dot interview"></i> Interview</span>
                        <span><i className="legend-dot followup"></i> Follow-up</span>
                        <span><i className="legend-dot selected"></i> Selected</span>
                        <span><i className="legend-dot rejected"></i> Rejected</span>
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