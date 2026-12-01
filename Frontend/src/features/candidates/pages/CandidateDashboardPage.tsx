
import { useEffect, useState } from "react";

import CandidateMenu, {
  type CandidateSection,
} from "../components/CandidateMenu";
import "./CandidateDashboardPage.css";

import CandidateApplicationPanel from "../components/CandidateApplication";
import CandidateCampaign from "../components/CandidateCampaign";
import CandidateElectionSchedule from "../components/CandidateElectionSchedule";
import CandidateFeedback from "../components/CandidateFeedback";
import CandidateNotices from "../components/CandidateNotices";
import CandidateNotifications from "../components/CandidateNotifications";
import CandidateParliamentVoting from "../components/CandidateParliamentVoting";
import CandidateStage1Status from "../components/CandidateStage1Status";
import CandidateStage2Status from "../components/CandidateStage2Status";
import CandidateVoteStatistics from "../components/CandidateVoteStatistics";

import { useAuthContext } from "../../../context/AuthContext";
import { getMyCandidate } from "../services/candidate.api";
import type { Candidate } from "../types/candidate.types";

function CandidateDashboardPage() {
  const { user, signOut } = useAuthContext();

  const [candidate, setCandidate] = useState<Candidate | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activeSection, setActiveSection] =
    useState<CandidateSection>("dashboard");

  useEffect(() => {
    let isMounted = true;

    const loadCandidateProfile = async () => {
      try {
        setLoading(true);
        setError("");

        const profile = await getMyCandidate();

        if (isMounted) {
          setCandidate(profile);
        }
      } catch (err: unknown) {
        if (isMounted) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not load your candidate profile."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    void loadCandidateProfile();

    return () => {
      isMounted = false;
    };
  }, []);

  const student = candidate?.student;

  const fullName = [
    student?.firstName ?? user?.firstName,
    student?.middleName ?? user?.middleName,
    student?.lastName ?? user?.lastName,
  ]
    .filter((part): part is string => Boolean(part))
    .join(" ");

  const initials =
    fullName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("") || "C";

  const sectionTitles: Record<CandidateSection, string> = {
    dashboard: "Candidate Dashboard",
    profile: "My Profile",
    application: "Phase 1 Application",
    "stage1-status": "Phase 1 Status",
    "stage2-status": "Phase 2 Status",
    "parliament-voting": "Parliament Scoring",
    campaign: "My Campaign",
    schedule: "Election Schedule",
    statistics: "Vote Statistics",
    notices: "Election Notices",
    notifications: "Notifications",
    feedback: "Feedback",
    candidacy: "My Candidacy",
    help: "Help & Chat",
    account: "My Account",
  };

  const renderActiveSection = () => {
    switch (activeSection) {
      case "dashboard":
        return (
          <>
            {loading && (
              <div role="status">
                Loading your candidate profile...
              </div>
            )}

            {!loading && error && (
              <div role="alert">
                <h3>Unable to load your profile</h3>
                <p>{error}</p>
              </div>
            )}

            {!loading && !error && !candidate && (
              <div role="status">
                No candidate profile was returned for this account.
              </div>
            )}

            {!loading && !error && candidate && (
              <>
                <section className="candidate-profile-card">
                  <div className="candidate-avatar" aria-hidden="true">
                    {initials}
                  </div>

                  <div className="candidate-profile-summary">
                    <span className="candidate-status">
                      Official Candidate
                    </span>

                    <h3>{fullName || "Candidate"}</h3>
                    <p>{candidate.studentId}</p>

                    <p>
                      {student?.department || "Department not available"}
                      {student?.yearSection
                        ? ` · ${student.yearSection}`
                        : ""}
                    </p>
                  </div>
                </section>

                <section className="candidate-stats">
                  <article className="candidate-stat-card">
                    <span className="candidate-stat-label">
                      Total Votes
                    </span>
                    <strong>{candidate.totalVotes}</strong>
                    <p>Votes recorded for your candidacy</p>
                  </article>

                  <article className="candidate-stat-card">
                    <span className="candidate-stat-label">
                      GPA
                    </span>
                    <strong>
                      {typeof student?.gpa === "number"
                        ? student.gpa.toFixed(2)
                        : "—"}
                    </strong>
                    <p>Academic information on your profile</p>
                  </article>

                  <article className="candidate-stat-card">
                    <span className="candidate-stat-label">
                      Manual Winner
                    </span>
                    <strong>
                      {candidate.manualWinner ? "Yes" : "No"}
                    </strong>
                    <p>Department Head's manual winner selection</p>
                  </article>
                </section>

                <section className="candidate-information-card">
                  <h3>Candidate Information</h3>

                  <dl className="candidate-information-grid">
                    <div>
                      <dt>Student ID</dt>
                      <dd>{candidate.studentId}</dd>
                    </div>

                    <div>
                      <dt>Department</dt>
                      <dd>{student?.department || "Not available"}</dd>
                    </div>

                    <div>
                      <dt>Year / Section</dt>
                      <dd>{student?.yearSection || "Not available"}</dd>
                    </div>

                    <div>
                      <dt>Candidate Since</dt>
                      <dd>
                        {candidate.createdAt
                          ? new Date(
                              candidate.createdAt
                            ).toLocaleDateString()
                          : "Not available"}
                      </dd>
                    </div>
                  </dl>
                </section>
              </>
            )}
          </>
        );

      case "profile":
        return (
          <section>
            <h3>My Profile</h3>

            {loading ? (
              <p>Loading profile...</p>
            ) : (
              <>
                <p><strong>Name:</strong> {fullName || "Not available"}</p>
                <p><strong>Student ID:</strong> {candidate?.studentId || "Not available"}</p>
                <p><strong>Department:</strong> {student?.department || "Not available"}</p>
                <p><strong>Year / Section:</strong> {student?.yearSection || "Not available"}</p>
                <p><strong>GPA:</strong> {student?.gpa ?? "Not available"}</p>
              </>
            )}
          </section>
        );

      case "application":
        return <CandidateApplicationPanel />;

      case "stage1-status":
        return (
          <CandidateStage1Status
            onBack={() => setActiveSection("dashboard")}
          />
        );

      case "stage2-status":
        return <CandidateStage2Status />;

      case "parliament-voting":
        return <CandidateParliamentVoting />;

      case "campaign":
        return <CandidateCampaign />;

      case "schedule":
        return <CandidateElectionSchedule />;

      case "statistics":
        return <CandidateVoteStatistics />;

      case "notices":
        return <CandidateNotices />;

      case "notifications":
        return <CandidateNotifications />;

      case "feedback":
        return <CandidateFeedback />;

      case "candidacy":
        return (
          <section>
            <h3>My Candidacy</h3>

            {loading ? (
              <p>Loading candidacy information...</p>
            ) : candidate ? (
              <>
                <p><strong>Student ID:</strong> {candidate.studentId}</p>
                <p><strong>Total Votes:</strong> {candidate.totalVotes}</p>
                <p>
                  <strong>Manual Winner:</strong>{" "}
                  {candidate.manualWinner ? "Yes" : "No"}
                </p>
              </>
            ) : (
              <p>Candidate information is not available.</p>
            )}
          </section>
        );

      case "help":
        return (
          <section>
            <h3>Help & Chat</h3>
            <p>
              Contact the Student Union election administration
              for assistance with your candidacy.
            </p>
            <p>
              The chat feature has not yet been connected to this page.
            </p>
          </section>
        );

      case "account":
        return (
          <section>
            <h3>My Account</h3>
            <p><strong>Name:</strong> {fullName || "Not available"}</p>
            <p><strong>Role:</strong> {user?.role || "Not available"}</p>
            <p><strong>Student ID:</strong> {candidate?.studentId || "Not available"}</p>

            <button
              type="button"
              onClick={() => void signOut()}
            >
              Sign Out
            </button>
          </section>
        );

      default:
        return <p>This section is not available.</p>;
    }
  };

  return (
    <main className="candidate-dashboard">
      <header className="candidate-header">
        <div className="candidate-brand">
          <div className="candidate-logo">DMU</div>

          <div>
            <h1>Debre Markos University</h1>
            <p>Bure Campus · Student Union Election System</p>
          </div>
        </div>

        <button
          className="candidate-signout"
          type="button"
          onClick={() => void signOut()}
        >
          Sign Out
        </button>
      </header>

      <div className="candidate-layout">
        <CandidateMenu
          activeSection={activeSection}
          onSectionChange={setActiveSection}
          onSignOut={() => void signOut()}
        />

        <section className="candidate-main">
          <div className="candidate-page-heading">
            <div>
              <p className="candidate-eyebrow">
                CANDIDATE PORTAL
              </p>

              <h2>{sectionTitles[activeSection]}</h2>

              <p className="candidate-subtitle">
                View your candidate profile and election information.
              </p>
            </div>
          </div>

          {renderActiveSection()}
        </section>
      </div>
    </main>
  );
}

export default CandidateDashboardPage;
