import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { LanguageContext, type Language } from './LanguageContext';

const translations: Record<string, string> = {
  'Dashboard': 'ዳሽቦርድ',
  'My Courses': 'የእኔ ኮርሶች',
  'Courses': 'ኮርሶች',
  'Exams': 'ፈተናዎች',
  'Updates & Calendar': 'ዜናዎች እና የቀን መቁጠሪያ',
  'Classroom Hub': 'የክፍል ማዕከል',
  'Users': 'ተጠቃሚዎች',
  'Grading': 'ውጤት መስጠት',
  'Payments': 'ክፍያዎች',
  'System Settings': 'የስርዓት ቅንብሮች',
  'Hanna AI': 'ሃና AI',
  'Logout': 'ውጣ',
  'Hello,': 'ሰላም፣',
  'Settings': 'ቅንብሮች',
  'Sign In': 'ግባ',
  'Sign in': 'ግባ',
  'Get started': 'ይጀምሩ',
  'Back to Home': 'ወደ መነሻ ተመለስ',
  'Welcome Back': 'እንኳን ደህና መጡ',
  'Log in to continue your learning journey': 'የትምህርት ጉዞዎን ለመቀጠል ይግቡ',
  'Username': 'የተጠቃሚ ስም',
  'Password': 'የይለፍ ቃል',
  'Enter your username': 'የተጠቃሚ ስምዎን ያስገቡ',
  'Signing in...': 'በመግባት ላይ...',
  'Register here': 'እዚህ ይመዝገቡ',
  "Don't have an account?": 'መለያ የለዎትም?',
  'Create Account': 'መለያ ይፍጠሩ',
  'Join Hanna Academy today': 'ዛሬ የሃና አካዳሚ አባል ይሁኑ',
  'Full Name': 'ሙሉ ስም',
  'Email (Optional)': 'ኢሜይል (አማራጭ)',
  'Email Address': 'የኢሜይል አድራሻ',
  'Choose a username': 'የተጠቃሚ ስም ይምረጡ',
  'Create a strong password': 'ጠንካራ የይለፍ ቃል ይፍጠሩ',
  'I am a:': 'እኔ፦',
  'Student': 'ተማሪ',
  'Teacher': 'መምህር',
  'Creating Account...': 'መለያ በመፍጠር ላይ...',
  'Already have an account?': 'አስቀድመው መለያ አለዎት?',
  'Login here': 'እዚህ ይግቡ',
  'Create an account': 'መለያ ይፍጠሩ',
  'EN-አማ': 'EN-አማ',
  'An online learning platform': 'የመስመር ላይ የትምህርት መድረክ',
  'Learn Directly from': 'በቀጥታ ከ',
  'Join courses, attend live lessons, access teacher-shared materials, and take exams in one learning space.': 'ኮርሶችን ይቀላቀሉ፣ የቀጥታ ትምህርቶችን ይከታተሉ፣ በመምህራን የተጋሩ ቁሳቁሶችን ያግኙ እና ፈተናዎችን በአንድ ቦታ ይውሰዱ።',
  'Student Portal': 'የተማሪ መግቢያ',
  'Teacher Portal': 'የመምህር መግቢያ',
  'Enrolled students': 'የተመዘገቡ ተማሪዎች',
  'Published exams': 'የታተሙ ፈተናዎች',
  'Hanna Academy totals': 'የሃና አካዳሚ ጠቅላላ መረጃ',
  'Counts from the database': 'ከዳታቤዝ የተገኙ ቁጥሮች',
  'Could not load platform totals. Check that the backend is running and connected to the expected database.': 'የመድረኩን ጠቅላላ መረጃ መጫን አልተቻለም። የኋላ ክፍሉ እየሰራ እና ከትክክለኛው ዳታቤዝ ጋር የተገናኘ መሆኑን ያረጋግጡ።',
  'Platform tour': 'የመድረኩ ጉብኝት',
  'Get to know Hanna Academy': 'ሃና አካዳሚን ይተዋወቁ',
  'Take a quick look at the learning tools, courses, and live classes waiting for you.': 'የትምህርት መሳሪያዎችን፣ ኮርሶችን እና የቀጥታ ክፍሎችን በአጭሩ ይመልከቱ።',
  'A clear place to learn and teach': 'ለመማር እና ለማስተማር የተዘጋጀ ቦታ',
  'Explore the tools already available in Hanna Academy.': 'በሃና አካዳሚ የሚገኙ መሳሪያዎችን ይመልከቱ።',
  'Live Classes': 'የቀጥታ ትምህርቶች',
  'Join scheduled live video sessions with your teacher through integrated Jitsi rooms.': 'በተቀናጁ የJitsi ክፍሎች ከመምህርዎ ጋር የቀጥታ ቪዲዮ ትምህርቶችን ይቀላቀሉ።',
  'Courses and Materials': 'ኮርሶች እና የትምህርት ቁሳቁሶች',
  'Enroll in courses and access learning materials shared by your teachers.': 'በኮርሶች ይመዝገቡ እና በመምህራንዎ የተጋሩ የትምህርት ቁሳቁሶችን ያግኙ።',
  'Exams and Feedback': 'ፈተናዎች እና ግብረመልስ',
  'Take online exams, review your scores, and see feedback from your teacher.': 'የመስመር ላይ ፈተናዎችን ይውሰዱ፣ ውጤቶችዎን ይመልከቱ እና ከመምህርዎ ግብረመልስ ያግኙ።',
  'Getting started': 'መጀመር',
  'Your learning journey, step by step': 'የትምህርት ጉዞዎ፣ ደረጃ በደረጃ',
  'The platform brings your courses, live lessons, and assessments together.': 'መድረኩ ኮርሶችዎን፣ የቀጥታ ትምህርቶችን እና ምዘናዎችን በአንድ ላይ ያቀርባል።',
  'Create your account': 'መለያዎን ይፍጠሩ',
  'Register as a student or teacher and sign in to your portal.': 'እንደ ተማሪ ወይም መምህር ይመዝገቡ እና ወደ መግቢያዎ ይግቡ።',
  'Join a course': 'ኮርስ ይቀላቀሉ',
  'Find your courses, review shared materials, and join scheduled live classes.': 'ኮርሶችዎን ያግኙ፣ የተጋሩ ቁሳቁሶችን ይመልከቱ እና የቀጥታ ትምህርቶችን ይቀላቀሉ።',
  'Learn and progress': 'ይማሩ እና ይሻሻሉ',
  'Complete available exams and review your results and teacher feedback.': 'ያሉትን ፈተናዎች ይጨርሱ፣ ውጤቶችዎን እና የመምህር ግብረመልስን ይመልከቱ።',
  'Ready to get started?': 'ለመጀመር ዝግጁ ነዎት?',
  'Create an account to access courses, lessons, and assessments.': 'ኮርሶችን፣ ትምህርቶችን እና ምዘናዎችን ለማግኘት መለያ ይፍጠሩ።',
  'All rights reserved.': 'መብቱ በሙሉ የተጠበቀ ነው።',
  'Privacy': 'ግላዊነት',
  'Terms': 'ውሎች',
  'Support': 'ድጋፍ',
  'Discover': 'ያግኙ',
  'Search...': 'ፈልግ...',
  'No description.': 'መግለጫ የለም።',
  'File uploaded!': 'ፋይሉ ተጭኗል!',
  'Upload failed.': 'መጫን አልተሳካም።',
  'Failed to create course.': 'ኮርሱን መፍጠር አልተቻለም።',
  'Please toggle the course to LIVE first!': 'መጀመሪያ ኮርሱን ወደ ቀጥታ ሁኔታ ያቀናብሩ!',
  'Students:': 'ተማሪዎች፦',
  'Get clear explanations and supportive study guidance.': 'ግልጽ ማብራሪያዎችን እና የጥናት ድጋፍ ያግኙ።',
  'Ask for teaching support or prepare lesson and exam drafts.': 'የማስተማር ድጋፍ ይጠይቁ ወይም የትምህርት እና የፈተና ረቂቆችን ያዘጋጁ።',
  'Discuss teaching, learning, and classroom ideas.': 'ስለ ማስተማር፣ መማር እና የክፍል ሀሳቦች ይወያዩ።',
  'Draft objectives, activities, and assessment.': 'ዓላማዎችን፣ ተግባሮችን እና ምዘናን ያርቅቁ።',
  'Create draft questions with a reviewable answer key.': 'ሊገመገም የሚችል የመልስ ቁልፍ ያላቸውን ጥያቄዎች ያርቅቁ።',
  'Ask about a subject or concept you are studying…': 'ስለሚያጠኑት ትምህርት ወይም ሀሳብ ይጠይቁ…',
  'Include subject, grade level, learning goal, and lesson duration…': 'ትምህርቱን፣ የክፍል ደረጃን፣ የመማር ግብን እና የትምህርት ቆይታን ያካትቱ…',
  'Include subject, grade level, topics, and question types…': 'ትምህርቱን፣ የክፍል ደረጃን፣ ርዕሶችን እና የጥያቄ አይነቶችን ያካትቱ…',
  'Ask a teaching or learning question…': 'ስለ ማስተማር ወይም መማር ጥያቄ ይጠይቁ…',
  'When available, relevant text from PDFs in your active enrolled courses is sent to Groq to help answer your question. Scanned or encrypted PDFs may not be readable.': 'በሚገኝበት ጊዜ፣ በንቁ ኮርሶችዎ ውስጥ ካሉ PDF ፋይሎች ጋር የተያያዘ ጽሑፍ ለጥያቄዎ መልስ እንዲሰጥ Groq ይላካል። የተቃኙ ወይም የተመሰጠሩ PDF ፋይሎች ላይነበቡ ይችላሉ።',
  'What would you like to learn?': 'ምን መማር ይፈልጋሉ?',
  'What are you working on?': 'በምን ላይ እየሰሩ ነው?',
  'Ask a question and Hanna AI will help you understand the idea step by step.': 'ጥያቄ ይጠይቁ፤ ሃና AI ሀሳቡን ደረጃ በደረጃ እንዲረዱ ይረዳዎታል።',
  'Describe your class, lesson, or assessment needs to get started.': 'ለመጀመር የክፍልዎን፣ የትምህርትዎን ወይም የምዘና ፍላጎትዎን ይግለጹ።',
  'Hanna AI is preparing a response…': 'ሃና AI መልስ እያዘጋጀ ነው…',
  'The AI assistant could not complete your request. Please try again.': 'የAI ረዳቱ ጥያቄዎን ማጠናቀቅ አልቻለም። እንደገና ይሞክሩ።',
  'No questions yet.': 'እስካሁን ጥያቄዎች የሉም።',
  'Materials': 'የትምህርት ቁሳቁሶች',
  'Open': 'ክፈት',
  'Save': 'አስቀምጥ',
  'No materials yet.': 'እስካሁን ቁሳቁሶች የሉም።',
  'Enroll Now': 'አሁን ይመዝገቡ',
  'Join Live Class': 'የቀጥታ ትምህርቱን ይቀላቀሉ',
  'Profile Settings': 'የመገለጫ ቅንብሮች',
  'Update your personal information and password': 'የግል መረጃዎን እና የይለፍ ቃልዎን ያዘምኑ',
  'Change Password': 'የይለፍ ቃል ይቀይሩ',
  "Leave blank if you don't want to change your password.": 'የይለፍ ቃልዎን መቀየር ካልፈለጉ ባዶ ይተዉት።',
  'Current Password': 'አሁን ያለው የይለፍ ቃል',
  'New Password': 'አዲስ የይለፍ ቃል',
  'Confirm New Password': 'አዲሱን የይለፍ ቃል ያረጋግጡ',
  'Save Changes': 'ለውጦችን አስቀምጥ',
  'Saving Changes...': 'ለውጦችን በማስቀመጥ ላይ...',
  'Exam Portal': 'የፈተና መግቢያ',
  'Exam Summary': 'የፈተና ማጠቃለያ',
  'Answer here...': 'መልስዎን እዚህ ይጻፉ...',
  'Write essay...': 'ድርሰትዎን ይጻፉ...',
  'Leave Class': 'ከክፍሉ ውጣ',
  'Account payments': 'የመለያ ክፍያዎች',
  'Go to my courses': 'ወደ ኮርሶቼ ሂድ',
  'Payment not approved': 'ክፍያው አልጸደቀም',
  'Refresh payment status': 'የክፍያ ሁኔታን አድስ',
  'All payments': 'ሁሉም ክፍያዎች',
  'Pending': 'በመጠባበቅ ላይ',
  'Verified': 'ተረጋግጧል',
  'Rejected': 'ውድቅ ተደርጓል',
  'User Management': 'የተጠቃሚ አስተዳደር',
  'Status': 'ሁኔታ',
  'Actions': 'ተግባሮች',
  'Loading students…': 'ተማሪዎችን በመጫን ላይ…',
  'No students found.': 'ተማሪዎች አልተገኙም።',
  'No email': 'ኢሜይል የለም',
  'Blocked': 'ታግዷል',
  'Active': 'ንቁ',
  'Exam Management': 'የፈተና አስተዳደር',
  'Select Course': 'ኮርስ ይምረጡ',
  'Select a course to view its exams.': 'ፈተናዎቹን ለማየት ኮርስ ይምረጡ።',
  'No exams yet.': 'እስካሁን ፈተናዎች የሉም።',
  'Assessment Center': 'የምዘና ማዕከል',
  'Platform Controls': 'የመድረክ ቁጥጥሮች',
  'Billing & Verification': 'ክፍያ እና ማረጋገጫ',
  'Notifications': 'ማሳወቂያዎች',
  'Updates delivered to your account.': 'ወደ መለያዎ የሚላኩ ዝመናዎች።',
  'Calendar': 'የቀን መቁጠሪያ',
  'Course sessions, exams, and other scheduled events.': 'የኮርስ ክፍለ ጊዜዎች፣ ፈተናዎች እና ሌሎች የታቀዱ ዝግጅቶች።',
  'Course news': 'የኮርስ ዜናዎች',
  'News from your teachers': 'ከመምህራንዎ የተላኩ ዜናዎች',
  'Announcements can include text, an image, or a video.': 'ማስታወቂያዎች ጽሑፍ፣ ምስል ወይም ቪዲዮ ሊይዙ ይችላሉ።',
  'Mark read': 'እንደተነበበ ምልክት አድርግ',
  'Student feedback': 'ለተማሪ የተሰጠ ግብረመልስ',
  'Feedback from your teachers': 'ከመምህራንዎ የተሰጠ ግብረመልስ',
  'Event title': 'የዝግጅቱ ርዕስ',
  'Course session': 'የኮርስ ክፍለ ጊዜ',
  'Other': 'ሌላ',
  'All students': 'ሁሉም ተማሪዎች',
  'Details (optional)': 'ዝርዝር (አማራጭ)',
  'Schedule event': 'ዝግጅት ያቅዱ',
  'News title': 'የዜና ርዕስ',
  'Write an announcement...': 'ማስታወቂያ ይጻፉ...',
  'Publish news': 'ዜናውን ያትሙ',
  'Select student': 'ተማሪ ይምረጡ',
  'No course linked': 'ከኮርስ ጋር አልተገናኘም',
  'Subject': 'ርዕስ',
  'Write feedback or a note...': 'ግብረመልስ ወይም ማስታወሻ ይጻፉ...',
  'Send feedback': 'ግብረመልስ ላክ',
  'Question bank': 'የጥያቄዎች ማከማቻ',
  'Questions are saved here when created and can be added to multiple exams.': 'የተፈጠሩ ጥያቄዎች እዚህ ይቀመጣሉ እና በብዙ ፈተናዎች ላይ ሊጨመሩ ይችላሉ።',
  'New reusable question': 'እንደገና ሊጠቀሙበት የሚችሉት አዲስ ጥያቄ',
  'Multiple choice': 'ብዙ ምርጫ',
  'True / False': 'እውነት / ሐሰት',
  'Short answer': 'አጭር መልስ',
  'Essay': 'ድርሰት',
  'Correct text answer': 'ትክክለኛው የጽሑፍ መልስ',
  'Choose course to reuse in': 'እንደገና ለመጠቀም ኮርስ ይምረጡ',
  'Choose exam': 'ፈተና ይምረጡ',
  'Choose section': 'ክፍል ይምረጡ',
  'Add to exam': 'ወደ ፈተና ጨምር',
  'AI Assistant': 'የAI ረዳት',
  'Ask Hanna AI': 'ሃና AIን ይጠይቁ',
  'Lesson plan': 'የትምህርት እቅድ',
  'Exam draft': 'የፈተና ረቂቅ',
  'Study assistant': 'የጥናት ረዳት',
  'Your message': 'መልዕክትዎ',
  'Send': 'ላክ',
  'You': 'እርስዎ',
  'Open materials': 'የትምህርት ቁሳቁሶችን ይክፈቱ',
  'View materials': 'ቁሳቁሶችን ይመልከቱ',
  'Uploaded materials': 'የተጫኑ ቁሳቁሶች',
  'No materials uploaded for this course yet.': 'ለዚህ ኮርስ እስካሁን ቁሳቁሶች አልተጫኑም።',
  'Uploaded': 'ተጭኗል',
  'Create Course': 'ኮርስ ይፍጠሩ',
  'Start Live Class': 'የቀጥታ ትምህርት ጀምር',
  'Students': 'ተማሪዎች',
  'Create New Course': 'አዲስ ኮርስ ይፍጠሩ',
  'Course Title': 'የኮርስ ርዕስ',
  'Description': 'መግለጫ',
  'Upload Material': 'ቁሳቁስ ጫን',
  'Materials:': 'ቁሳቁሶች፦',
  "Need a hand? Let's talk.": 'እገዛ ይፈልጋሉ? እንነጋገር።',
  'Open Hanna AI assistant': 'የሃና AI ረዳትን ይክፈቱ',
  'Open Hanna AI chat': 'የሃና AI ውይይትን ይክፈቱ',
  'Close Hanna AI chat': 'የሃና AI ውይይትን ዝጋ',
  'Your learning companion': 'የትምህርት አጋርዎ',
  'What can I help you learn?': 'በምን እንዲማሩ ልርዳዎት?',
  "Ask a question and I'll help you work through it.": 'ጥያቄ ይጠይቁ፤ አብረን እንፈታዋለን።',
  'Sign in to chat': 'ለመወያየት ይግቡ',
  'Sign in to continue chatting': 'ውይይቱን ለመቀጠል ይግቡ',
  'Hanna is thinking...': 'ሃና እያሰበች ነው...',
  'Message Hanna AI...': 'ለሃና AI መልዕክት ይጻፉ...',
  'Enter to send · Shift+Enter for a new line': 'ለመላክ Enter · አዲስ መስመር Shift+Enter',
  'Full chat': 'ሙሉ ውይይት',
  'Send message': 'መልዕክት ላክ',
  'Switch to Amharic': 'ወደ አማርኛ ቀይር',
  'Switch to English': 'ወደ እንግሊዝኛ ቀይር',
  'Creating...': 'በመፍጠር ላይ...',
  'No students enrolled.': 'ምንም ተማሪ አልተመዘገበም።',
  'Error': 'ስህተት',
  'Success': 'ተሳክቷል',
  'Notice': 'ማሳሰቢያ',
  'OK': 'እሺ',
  'LIVE': 'በቀጥታ',
  'OFFLINE': 'ከመስመር ውጭ',
  'Here is a quick summary of your academy\'s performance.': 'የአካዳሚዎ አፈጻጸም አጭር ማጠቃለያ ይኸውና።',
  'Average Student Score per Exam': 'በእያንዳንዱ ፈተና የተማሪዎች አማካይ ውጤት',
  'Exam Pass/Fail Rate': 'የፈተና ማለፍ/መውደቅ መጠን',
  'Student Enrollment Trend': 'የተማሪ ምዝገባ አዝማሚያ',
  'My Progress Over Time': 'የእኔ እድገት በጊዜ ሂደት',
  'Course Completion': 'የኮርስ ማጠናቀቅ',
  'My Score vs Class Average': 'የእኔ ውጤት ከክፍል አማካይ ጋር',
  'Exam Title': 'የፈተና ርዕስ',
  'Duration (mins)': 'ቆይታ (ደቂቃ)',
  'Pass Score (%)': 'የማለፊያ ውጤት (%)',
  'Schedule publish (optional)': 'የህትመት ጊዜ ያቅዱ (አማራጭ)',
  'Leave blank to publish manually.': 'በእጅ ለማተም ባዶ ይተዉት።',
  'Save Exam': 'ፈተናውን አስቀምጥ',
  'Create Section': 'ክፍል ይፍጠሩ',
  'Section Title (e.g. Section 1: MCQ)': 'የክፍል ርዕስ (ለምሳሌ ክፍል 1፦ ብዙ ምርጫ)',
  'Instructions (e.g. Choose the best answer)': 'መመሪያዎች (ለምሳሌ ትክክለኛውን መልስ ይምረጡ)',
  'Marks': 'ነጥቦች',
  'Negative Marks': 'ቅጣት ነጥቦች',
  'Next: Add Questions': 'ቀጣይ፦ ጥያቄዎችን ጨምር',
  'Add Question': 'ጥያቄ ጨምር',
  'Question Text': 'የጥያቄ ጽሑፍ',
  'Correct:': 'ትክክለኛ፦',
  'Done Adding': 'ጨርሻለሁ',
  'Edit Question and Answer Key': 'ጥያቄ እና የመልስ ቁልፍ አርትዕ',
  'Calendar months': 'የቀን መቁጠሪያ ወራት',
  'Days': 'ቀናት',
  'Bank name': 'የባንክ ስም',
  'Account holder': 'የሂሳብ ባለቤት',
  'Account number': 'የሂሳብ ቁጥር',
  'Branch (optional)': 'ቅርንጫፍ (አማራጭ)',
  'Transfer instructions (optional)': 'የዝውውር መመሪያዎች (አማራጭ)',
  'Edit student': 'ተማሪን አርትዕ',
  'Regenerate password': 'የይለፍ ቃል እንደገና ፍጠር',
  'Delete student': 'ተማሪን ሰርዝ',
  'Temporary password generated': 'ጊዜያዊ የይለፍ ቃል ተፈጥሯል',
  'Copy password': 'የይለፍ ቃል ቅዳ',
  'Optional feedback for the student': 'ለተማሪው የሚሰጥ ግብረመልስ (አማራጭ)',
  'Enter current password': 'አሁን ያለውን የይለፍ ቃል ያስገቡ',
  'Video playback is not supported.': 'የቪዲዮ ማጫወት አይደገፍም።',
  'AI can make mistakes. Review generated content and do not share passwords or sensitive personal information.': 'AI ስህተት ሊሠራ ይችላል። የተፈጠረውን ይዘት ይገምግሙ እና የይለፍ ቃሎችን ወይም ሚስጥራዊ የግል መረጃን አያጋሩ።',
};

const reverseTranslations = Object.fromEntries(
  Object.entries(translations).map(([english, amharic]) => [amharic, english])
);

function translate(value: string, language: Language) {
  const dictionary = language === 'am' ? translations : reverseTranslations;
  const exact = dictionary[value.trim()];
  if (exact) {
    const leading = value.match(/^\s*/)?.[0] ?? '';
    const trailing = value.match(/\s*$/)?.[0] ?? '';
    return `${leading}${exact}${trailing}`;
  }

  if (language === 'am') {
    const greeting = value.match(/^(\s*)Hello, (.+?)(\s*)$/);
    if (greeting) return `${greeting[1]}ሰላም፣ ${greeting[2]}${greeting[3]}`;
    const welcome = value.match(/^(\s*)Welcome back, (.+?)(!?\s*)$/);
    if (welcome) return `${welcome[1]}እንኳን በደህና ተመለሱ፣ ${welcome[2]}!${welcome[3]}`;
  } else {
    const greeting = value.match(/^(\s*)ሰላም፣ (.+?)(\s*)$/);
    if (greeting) return `${greeting[1]}Hello, ${greeting[2]}${greeting[3]}`;
    const welcome = value.match(/^(\s*)እንኳን በደህና ተመለሱ፣ (.+?)!(\s*)$/);
    if (welcome) return `${welcome[1]}Welcome back, ${welcome[2]}!${welcome[3]}`;
  }

  return value;
}

function translateTree(root: ParentNode, language: Language) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node = walker.nextNode();
  while (node) {
    const parentTag = node.parentElement?.tagName;
    if (parentTag !== 'SCRIPT' && parentTag !== 'STYLE' && parentTag !== 'TEXTAREA') {
      const current = node.nodeValue ?? '';
      const next = translate(current, language);
      if (next !== current) node.nodeValue = next;
    }
    node = walker.nextNode();
  }

  const elements = root instanceof Element ? [root, ...root.querySelectorAll('*')] : root.querySelectorAll('*');
  elements.forEach(element => {
    ['placeholder', 'title', 'aria-label', 'alt'].forEach(attribute => {
      const current = element.getAttribute(attribute);
      if (current) {
        const next = translate(current, language);
        if (next !== current) element.setAttribute(attribute, next);
      }
    });
  });
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(() => (
    localStorage.getItem('language') === 'am' ? 'am' : 'en'
  ));

  useEffect(() => {
    document.documentElement.lang = language === 'am' ? 'am' : 'en';
    translateTree(document.body, language);

    const observer = new MutationObserver(records => {
      records.forEach(record => {
        if (record.type === 'characterData' && record.target.parentNode) {
          translateTree(record.target.parentNode, language);
        } else {
          record.addedNodes.forEach(node => {
            if (node instanceof Element || node instanceof DocumentFragment) {
              translateTree(node, language);
            } else if (node.nodeType === Node.TEXT_NODE && node.parentElement) {
              translateTree(node.parentElement, language);
            }
          });
          if (record.type === 'attributes' && record.target instanceof Element) {
            translateTree(record.target, language);
          }
        }
      });
    });
    observer.observe(document.body, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['placeholder', 'title', 'aria-label', 'alt'],
    });

    return () => observer.disconnect();
  }, [language]);

  const toggleLanguage = useCallback(() => {
    setLanguage(current => {
      const next = current === 'en' ? 'am' : 'en';
      localStorage.setItem('language', next);
      return next;
    });
  }, []);

  const value = useMemo(() => ({ language, toggleLanguage }), [language, toggleLanguage]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

