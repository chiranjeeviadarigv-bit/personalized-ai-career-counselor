"use client";
import { GraduationCap, Camera, Newspaper, Tv, Activity, CalendarClock, Sparkles, Wallet, HeartPulse, Trophy, Baby } from "lucide-react";
import { useCareerGuideSession } from "./hooks/useCareerGuideSession";
import LeftSidebar from "./LeftSidebar";
import RightSidebar from "./RightSidebar";
import GuidedOnboardingCard from "./GuidedOnboardingCard";
import ChatFeed from "./ChatFeed";
import ChatInputBar from "./ChatInputBar";
import CameraInterview from "./CameraInterview";
import WavesEntertainmentWidget from "./WavesEntertainmentWidget";
import AppearanceCoachWidget from "./AppearanceCoachWidget";
import RegionalNewsWidget from "./RegionalNewsWidget";
import LivePoseCapture from "./components/LivePoseCapture";
import DailyScheduleWidget from "./DailyScheduleWidget";
import AuspiciousCalendarWidget from "./AuspiciousCalendarWidget";
import FinancialAssessmentWidget from "./FinancialAssessmentWidget";
import PsychHealthObserverWidget from "./PsychHealthObserverWidget";
import SportsFitnessWidget from "./SportsFitnessWidget";
import KidsDashboardWidget from "./KidsDashboardWidget";

export default function CareerGuidePage() {
  const session = useCareerGuideSession();

  return (
    <main className="min-h-screen bg-linear-to-br from-slate-950 via-slate-950 to-indigo-950/30 text-slate-100 flex flex-col p-4 md:p-6">
      <header className="max-w-7xl w-full mx-auto flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <GraduationCap className="w-8 h-8 text-indigo-400" />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold">Personal Career &amp; Life Companion</h1>
              {session.motionTelemetry?.isMovingDevice && (
                <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-200 border border-cyan-400/50 font-semibold animate-pulse">
                  {session.motionTelemetry.motionMode} • {session.motionTelemetry.speedKmh.toFixed(1)} km/h
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400">
              Human-Paced AI Voice • Age &amp; Life Dashboards • Live Geo, Motion Speed &amp; Wellness
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              session.toggleWidgetWithVoice(
                "Live Pose and Posture Capture",
                session.showPoseCapture,
                session.setShowPoseCapture
              )
            }
            className="flex items-center gap-1.5 text-xs px-3.5 py-2 rounded-full border bg-emerald-500/15 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/25 transition"
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Live Pose &amp; Visibility</span>
          </button>

          <button
            type="button"
            onClick={() =>
              session.toggleWidgetWithVoice(
                "Appearance Coach",
                session.showAppearanceCoach,
                session.setShowAppearanceCoach
              )
            }
            className="flex items-center gap-1.5 text-xs px-3.5 py-2 rounded-full border bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-500/40 hover:bg-fuchsia-500/25 transition"
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Appearance Coach</span>
          </button>

          <button
            type="button"
            onClick={() =>
              session.toggleWidgetWithVoice(
                "Regional Live News",
                session.showRegionalNews,
                session.setShowRegionalNews
              )
            }
            className="flex items-center gap-1.5 text-xs px-3.5 py-2 rounded-full border bg-sky-500/15 text-sky-300 border-sky-500/40 hover:bg-sky-500/25 transition"
          >
            <Newspaper className="w-3.5 h-3.5" />
            <span>Regional Live News</span>
          </button>

          <button
            type="button"
            onClick={() =>
              session.toggleWidgetWithVoice(
                "Waves OTT Live",
                session.showEntertainment,
                session.setShowEntertainment
              )
            }
            className="flex items-center gap-1.5 text-xs px-3.5 py-2 rounded-full border bg-amber-500/15 text-amber-300 border-amber-500/40 hover:bg-amber-500/25 transition"
          >
            <Tv className="w-3.5 h-3.5" />
            <span>Waves OTT Live</span>
          </button>

          <button
            type="button"
            onClick={() =>
              session.toggleWidgetWithVoice(
                "Daily Schedule and Places Dashboard",
                session.showDailyPlanner,
                session.setShowDailyPlanner
              )
            }
            className="flex items-center gap-1.5 text-xs px-3.5 py-2 rounded-full border bg-cyan-500/15 text-cyan-300 border-cyan-500/40 hover:bg-cyan-500/25 transition"
          >
            <CalendarClock className="w-3.5 h-3.5" />
            <span>Daily Schedule &amp; Places</span>
          </button>

          <button
            type="button"
            onClick={() =>
              session.toggleWidgetWithVoice(
                "Auspicious Calendar Dashboard",
                session.showAuspiciousCalendar,
                session.setShowAuspiciousCalendar
              )
            }
            className="flex items-center gap-1.5 text-xs px-3.5 py-2 rounded-full border bg-amber-500/15 text-amber-200 border-amber-500/40 hover:bg-amber-500/25 transition"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Auspicious Calendar</span>
          </button>

          <button
            type="button"
            onClick={() =>
              session.toggleWidgetWithVoice(
                "Financial Assessment Dashboard",
                session.showFinancialAssessment,
                session.setShowFinancialAssessment
              )
            }
            className="flex items-center gap-1.5 text-xs px-3.5 py-2 rounded-full border bg-emerald-500/15 text-emerald-200 border-emerald-500/40 hover:bg-emerald-500/25 transition"
          >
            <Wallet className="w-3.5 h-3.5" />
            <span>Financial Assessment</span>
          </button>

          <button
            type="button"
            onClick={() =>
              session.toggleWidgetWithVoice(
                "Opt-In Psychological and Health Observer",
                session.showPsychHealthObserver,
                session.setShowPsychHealthObserver
              )
            }
            className="flex items-center gap-1.5 text-xs px-3.5 py-2 rounded-full border bg-rose-500/15 text-rose-200 border-rose-500/40 hover:bg-rose-500/25 transition"
          >
            <HeartPulse className="w-3.5 h-3.5" />
            <span>Psych &amp; Health Check</span>
          </button>

          <button
            type="button"
            onClick={() =>
              session.toggleWidgetWithVoice(
                "Sports and Fitness Module",
                session.showSportsFitness,
                session.setShowSportsFitness
              )
            }
            className="flex items-center gap-1.5 text-xs px-3.5 py-2 rounded-full border bg-orange-500/15 text-orange-200 border-orange-500/40 hover:bg-orange-500/25 transition"
          >
            <Trophy className="w-3.5 h-3.5" />
            <span>Sports &amp; Fitness</span>
          </button>

          <button
            type="button"
            onClick={() =>
              session.toggleWidgetWithVoice(
                "Kids Animated Stories and Cartoon Movies Dashboard",
                session.showKidsDashboard,
                session.setShowKidsDashboard
              )
            }
            className="flex items-center gap-1.5 text-xs px-3.5 py-2 rounded-full border bg-pink-500/15 text-pink-200 border-pink-500/40 hover:bg-pink-500/25 transition"
          >
            <Baby className="w-3.5 h-3.5" />
            <span>Kids Zone</span>
          </button>
        </div>
      </header>

      {session.showKidsDashboard && (
        <div className="max-w-7xl w-full mx-auto mb-4">
          <KidsDashboardWidget
            language={session.selectedLang.label}
            location={session.location || session.detectedGeo.locationLabel}
            onSpeak={(msg) => session.speakText(msg, session.selectedLang.code)}
            onClose={() => session.setShowKidsDashboard(false)}
          />
        </div>
      )}

      {session.showPsychHealthObserver && (
        <div className="max-w-7xl w-full mx-auto mb-4">
          <PsychHealthObserverWidget
            location={session.location || session.detectedGeo.locationLabel}
            detectedIp={session.detectedGeo.ip}
            language={session.selectedLang.label}
            onLocationChange={session.setLocation}
            onSpeak={(msg) => session.speakText(msg, session.selectedLang.code)}
            onClose={() => session.setShowPsychHealthObserver(false)}
          />
        </div>
      )}

      {session.showSportsFitness && (
        <div className="max-w-7xl w-full mx-auto mb-4">
          <SportsFitnessWidget
            location={session.location || session.detectedGeo.locationLabel}
            language={session.selectedLang.label}
            onSpeak={(msg) => session.speakText(msg, session.selectedLang.code)}
            onClose={() => session.setShowSportsFitness(false)}
          />
        </div>
      )}

      {session.showAuspiciousCalendar && (
        <div className="max-w-7xl w-full mx-auto mb-4">
          <AuspiciousCalendarWidget
            contextText={session.allContext}
            language={session.selectedLang.label}
            onSpeak={(msg) => session.speakText(msg, session.selectedLang.code)}
            onClose={() => session.setShowAuspiciousCalendar(false)}
          />
        </div>
      )}

      {session.showFinancialAssessment && (
        <div className="max-w-7xl w-full mx-auto mb-4">
          <FinancialAssessmentWidget
            language={session.selectedLang.label}
            onSpeak={(msg) => session.speakText(msg, session.selectedLang.code)}
            onClose={() => session.setShowFinancialAssessment(false)}
          />
        </div>
      )}

      {session.showDailyPlanner && (
        <div className="max-w-7xl w-full mx-auto mb-4">
          <DailyScheduleWidget
            location={session.location || session.detectedGeo.locationLabel}
            language={session.selectedLang.label}
            ageGroup={session.ageGroup}
            motionTelemetry={session.motionTelemetry}
            onLocationChange={session.setLocation}
            onSpeak={(msg) => session.speakText(msg, session.selectedLang.code)}
            onClose={() => session.setShowDailyPlanner(false)}
          />
        </div>
      )}

      {session.showPoseCapture && (
        <div className="max-w-7xl w-full mx-auto mb-4">
          <LivePoseCapture
            language={session.selectedLang.shortName}
            onSpeak={(msg) => session.speakText(msg, session.selectedLang.code)}
            onClose={() => session.setShowPoseCapture(false)}
          />
        </div>
      )}

      {session.showAppearanceCoach && (
        <div className="max-w-7xl w-full mx-auto mb-4">
          <AppearanceCoachWidget
            language={session.selectedLang.label}
            ageGroup={session.ageGroup}
            onSpeak={(text) => session.speakText(text, session.selectedLang.code)}
            onClose={() => session.setShowAppearanceCoach(false)}
          />
        </div>
      )}

      {session.showRegionalNews && (
        <div className="max-w-7xl w-full mx-auto mb-4">
          <RegionalNewsWidget
            location={session.location || session.detectedGeo.locationLabel}
            language={session.selectedLang.label}
            onLocationChange={session.setLocation}
            onClose={() => session.setShowRegionalNews(false)}
          />
        </div>
      )}

      {session.showEntertainment && (
        <div className="max-w-7xl w-full mx-auto mb-4">
          <WavesEntertainmentWidget
            language={session.selectedLang.label}
            ageGroup={session.ageGroup}
            onClose={() => session.setShowEntertainment(false)}
          />
        </div>
      )}

      <div className="max-w-7xl w-full mx-auto flex-1 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <LeftSidebar
          selectedLang={session.selectedLang}
          onSelectLang={session.handleSelectLanguage}
          ageGroup={session.ageGroup}
          onChangeAgeGroup={(grp) => {
            session.setAgeGroup(grp);
            session.speakText(`Age category updated to ${grp}.`, session.selectedLang.code);
          }}
          userAccount={session.userAccount}
          onVaultLogin={session.handleVaultLogin}
          onVaultLogout={session.handleVaultLogout}
          voiceOutputEnabled={session.voiceOutputEnabled}
          isSpeaking={session.isSpeaking}
          onToggleVoiceOutput={session.handleToggleVoiceOutput}
        />

        <section className="lg:col-span-6 flex flex-col bg-slate-900/50 border border-slate-800 rounded-2xl p-4 min-h-[72vh]">
          <GuidedOnboardingCard
            onboardingStep={session.onboardingStep}
            selectedLang={session.selectedLang}
            detectedGeo={session.detectedGeo}
            ageInput={session.ageYears}
            classifiedCohort={session.classifiedCohort}
            voiceOutputEnabled={session.voiceOutputEnabled}
            isSpeaking={session.isSpeaking}
            onToggleVoice={session.handleToggleVoiceOutput}
            onSelectLanguage={session.handleSelectLanguage}
            onConfirmAge={session.handleConfirmAge}
            onSubmitStudentDetails={session.handleSubmitStudentDetails}
            onSubmitAdultDetails={session.handleSubmitAdultDetails}
            onResetToLanguageStep={session.handleResetToLanguageStep}
            onReplayAudio={session.replayCurrentStepAudio}
          />

          {session.interviewMode && (
            <CameraInterview
              roleTitle={session.interviewRole}
              feedback={session.latestFeedback}
              onExit={() => {
                session.setInterviewMode(false);
                session.speakText("Exited camera mock interview.", session.selectedLang.code);
              }}
            />
          )}

          <ChatFeed
            messages={session.messages}
            loading={session.loading}
            languageLabel={session.selectedLang.label}
            completedSteps={session.completedSteps}
            onToggleStep={session.toggleStep}
            onSpeakText={(t) => session.speakText(t, session.selectedLang.code)}
            onStartMockInterview={session.startMockInterview}
            onQuickPrompt={(p) => session.sendMessage(p)}
          />

          <ChatInputBar
            input={session.input}
            onChangeInput={session.setInput}
            selectedFile={session.selectedFile}
            onSelectFile={(f) => {
              session.setSelectedFile(f);
              if (f) session.speakText(`Attached file ${f.name}.`, session.selectedLang.code);
            }}
            isListening={session.isListening}
            onToggleListening={session.toggleListening}
            loading={session.loading}
            languageLabel={session.selectedLang.label}
            interviewMode={session.interviewMode}
            interviewRole={session.interviewRole}
            onSend={() => session.sendMessage()}
          />
        </section>

        <RightSidebar
          languageLabel={session.selectedLang.shortName}
          ageGroup={session.ageGroup}
          location={session.location}
          onChangeLocation={session.setLocation}
          societalStatus={session.societalStatus}
          onChangeSocietalStatus={session.setSocietalStatus}
          gender={session.gender}
          onChangeGender={session.setGender}
          healthNotes={session.healthNotes}
          onChangeHealthNotes={session.setHealthNotes}
          activeContext={session.allContext}
          liveSummary={session.liveSummary}
          healthAssessments={session.healthAssessments}
          onNewHealthAssessment={(item) =>
            session.setHealthAssessments((prev) => [item, ...prev])
          }
          onSpeak={(text) => session.speakText(text, session.selectedLang.code)}
          onSelectStream={(prompt) => session.sendMessage(prompt)}
        />
      </div>
    </main>
  );
}
