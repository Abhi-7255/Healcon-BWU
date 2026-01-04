// Wait for the DOM to be fully loaded
document.addEventListener('DOMContentLoaded', () => {

    // --- Page Navigation ---
    const allPages = document.querySelectorAll('.page-content');
    const allNavLinks = document.querySelectorAll('.nav-link, .nav-link-mobile, #desktop-register-button, #mobile-register-button');
    const mainNavbar = document.getElementById('navbar');
    const mobileMenu = document.getElementById('mobileMenu');
    let currentPage = 'home';

    // Function to show a page
    function showPage(pageId) {
        if (pageId === currentPage) return;
        
        const activePage = document.getElementById(currentPage + '-page');
        const newPage = document.getElementById(pageId + '-page');

        // Update active nav links
        allNavLinks.forEach(link => {
            link.classList.remove('nav-active');
            if (link.dataset.page === pageId) {
                link.classList.add('nav-active');
            }
        });

        // Hide mobile menu
        mobileMenu.classList.add('hidden');

        if (activePage) activePage.classList.add('hidden');
        if (newPage) newPage.classList.remove('hidden');

        currentPage = pageId;
        window.scrollTo(0, 0); // Scroll to top
    }

    // Add click listeners to all nav links
    allNavLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const pageId = link.dataset.page;
            showPage(pageId);
        });
    });

    // --- Mobile Menu Toggle ---
    const mobileMenuButton = document.getElementById('mobileMenuButton');
    mobileMenuButton.addEventListener('click', () => {
        mobileMenu.classList.toggle('hidden');
    });

    // --- Back to Top Button ---
    const backToTopButton = document.getElementById('backToTopButton');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 300) {
            backToTopButton.style.visibility = 'visible';
            backToTopButton.style.opacity = '1';
        } else {
            backToTopButton.style.opacity = '0';
            setTimeout(() => {
                backToTopButton.style.visibility = 'hidden';
            }, 300); // Match transition duration
        }
    });

    backToTopButton.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // --- AI Assistant Modal (Paper) ---
    const paperModalBackdrop = document.getElementById('ai-modal-backdrop');
    const openPaperModalButton = document.getElementById('open-ai-modal');
    const closePaperModalButton = document.getElementById('close-ai-modal');
    const generateButton = document.getElementById('generate-ai-feedback');
    const generateButtonText = document.getElementById('generate-ai-text');
    const loadingSpinner = document.getElementById('ai-loading-spinner');
    const aiOutput = document.getElementById('ai-output');
    const aiError = document.getElementById('ai-error');

    if (openPaperModalButton) {
        openPaperModalButton.addEventListener('click', openPaperModal);
    }
    if (closePaperModalButton) {
        closePaperModalButton.addEventListener('click', closePaperModal);
    }
    if (paperModalBackdrop) {
        paperModalBackdrop.addEventListener('click', (e) => {
            if (e.target === paperModalBackdrop) {
                closePaperModal();
            }
        });
    }

    function openPaperModal() {
        if (paperModalBackdrop) paperModalBackdrop.classList.remove('hidden');
    }
    function closePaperModal() {
        if (paperModalBackdrop) paperModalBackdrop.classList.add('hidden');
    }


    // --- AI Speaker Bio Modal ---
    const bioModalBackdrop = document.getElementById('ai-bio-modal-backdrop');
    const openBioModalButtons = document.querySelectorAll('.open-bio-modal');
    const closeBioModalButton = document.getElementById('close-ai-bio-modal');
    const bioSpeakerName = document.getElementById('ai-bio-speaker-name');
    const bioOutput = document.getElementById('ai-bio-output');
    const bioLoading = document.getElementById('ai-bio-loading');
    const bioContent = document.getElementById('ai-bio-content');
    const bioError = document.getElementById('ai-bio-error');

    function openBioModal() {
        if (bioModalBackdrop) bioModalBackdrop.classList.remove('hidden');
    }
    function closeBioModal() {
        if (bioModalBackdrop) bioModalBackdrop.classList.add('hidden');
    }

    openBioModalButtons.forEach(button => {
        button.addEventListener('click', async () => {
            const speakerName = button.dataset.speakerName;
            const speakerOrg = button.dataset.speakerOrg;

            // Reset modal state
            if (bioSpeakerName) bioSpeakerName.textContent = `Loading info for ${speakerName}...`;
            if (bioLoading) bioLoading.classList.remove('hidden');
            if (bioContent) bioContent.textContent = '';
            if (bioError) bioError.textContent = '';
            openBioModal();
            
            // --- **FIXED** Combined Prompt for Bio ---
            const combinedPrompt = `You are a professional conference assistant. 
            Using Google Search, find and provide a concise, single-paragraph biography (around 100-150 words) for the following academic/professional:
            
            Name: ${speakerName}
            Affiliation: ${speakerOrg}
            
            Focus on their current role and key achievements. Use a professional, informative tone.
            If you cannot find specific information, please state that.`;


            try {
                const generatedBio = await callGeminiBioApi(combinedPrompt);
                if (bioSpeakerName) bioSpeakerName.textContent = speakerName;
                if (bioContent) bioContent.textContent = generatedBio;
            } catch (error) {
                console.error("Gemini Bio API Error:", error);
                if (bioSpeakerName) bioSpeakerName.textContent = `Error for ${speakerName}`;
                if (bioError) bioError.textContent = 'Sorry, I couldn\'t find detailed information for this speaker. Please check their affiliated organization\'s website.';
            } finally {
                if (bioLoading) bioLoading.classList.add('hidden');
            }
        });
    });

    if (closeBioModalButton) {
        closeBioModalButton.addEventListener('click', closeBioModal);
    }
    if (bioModalBackdrop) {
        bioModalBackdrop.addEventListener('click', (e) => {
            if (e.target === bioModalBackdrop) {
                closeBioModal();
            }
        });
    }


    // --- Gemini API Call (Paper Assistant) ---
    if (generateButton) {
        generateButton.addEventListener('click', async () => {
            const idea = document.getElementById('paper-idea').value;
            const track = document.getElementById('paper-track').value;

            if (!idea.trim()) {
                if (aiError) aiError.textContent = 'Please enter your paper idea or abstract first.';
                if (aiOutput) aiOutput.classList.remove('hidden');
                return;
            }

            // Show loading state
            generateButton.disabled = true;
            if (generateButtonText) generateButtonText.classList.add('hidden');
            if (loadingSpinner) loadingSpinner.classList.remove('hidden');
            if (aiOutput) aiOutput.classList.add('hidden');
            if (aiError) aiError.textContent = '';

            // --- System Prompt ---
            const systemPrompt = `You are an expert academic reviewer for a healthcare management conference named "HEALCON 2026".
The conference theme is "Sustainable Healthcare, Public Health, and Management: Building Resilience through AI and Innovation".

A user is submitting their paper idea and selected track. Your task is to provide constructive, professional feedback in three parts.
1.  **Revised Abstract:** Rewrite their idea/abstract into a more professional, concise, and compelling abstract (around 150-200 words) suitable for a conference submission.
2.  **Title Suggestions:** Provide 3 new, strong title suggestions for their paper.
3.  **Track Fit Analysis:** Briefly explain (2-3 sentences) how their paper idea fits the selected track and the overall conference theme.

Format your response as a valid JSON object with the following keys:
{
  "revised_abstract": "...",
  "title_suggestions": ["...", "...", "..."],
  "track_fit_analysis": "..."
}
`;

            // --- User Query ---
            const userQuery = `
Paper Idea/Abstract:
"${idea}"

Selected Track:
"${track}"

Please provide your feedback based on these details.
`;

            try {
                const generatedContent = await callGeminiApi(systemPrompt, userQuery);
                
                // Parse the JSON response
                const content = JSON.parse(generatedContent);

                // Populate the output fields
                const aiAbstract = document.getElementById('ai-abstract');
                if (aiAbstract) aiAbstract.textContent = content.revised_abstract || "No abstract generated.";
                
                const titlesList = document.getElementById('ai-titles');
                if (titlesList) {
                    titlesList.innerHTML = '';
                    if (content.title_suggestions && content.title_suggestions.length > 0) {
                        content.title_suggestions.forEach(title => {
                            const li = document.createElement('li');
                            li.textContent = title;
                            titlesList.appendChild(li);
                        });
                    } else {
                        titlesList.innerHTML = '<li>No titles suggested.</li>';
                    }
                }

                const aiFit = document.getElementById('ai-fit');
                if (aiFit) aiFit.textContent = content.track_fit_analysis || "No analysis provided.";

                // Show the output
                if (aiOutput) aiOutput.classList.remove('hidden');

            } catch (error) {
                console.error("Gemini API Error:", error);
                if (aiError) aiError.textContent = 'An error occurred while generating feedback. Please try again. ' + error.message;
                if (aiOutput) aiOutput.classList.remove('hidden');
            } finally {
                // Hide loading state
                generateButton.disabled = false;
                if (generateButtonText) generateButtonText.classList.remove('hidden');
                if (loadingSpinner) loadingSpinner.classList.add('hidden');
            }
        });
    }

    // --- Gemini API Fetch Function (JSON for Paper) ---
    async function callGeminiApi(systemPrompt, userQuery, retries = 3, delay = 1000) {
        const apiKey = ""; // API key is handled by the environment
        const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`;

        const payload = {
            systemInstruction: {
                parts: [{ text: systemPrompt }]
            },
            contents: [{
                parts: [{ text: userQuery }]
            }],
            generationConfig: {
                responseMimeType: "application/json",
            }
        };

        return await makeApiCall(apiUrl, payload, retries, delay);
    }

    // --- Gemini API Fetch Function (Grounded Search for Bio) ---
    async function callGeminiBioApi(combinedPrompt, retries = 3, delay = 1000) {
        const apiKey = ""; // API key is handled by the environment
        const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`;

        // **FIXED PAYLOAD: Using the combined prompt directly in contents**
        const payload = {
            contents: [{
                parts: [{ text: combinedPrompt }] // Combined prompt goes here
            }],
            tools: [{ "google_search": {} }], // Enable Google Search
        };

        return await makeApiCall(apiUrl, payload, retries, delay);
    }

    // --- Shared API Call Logic ---
    async function makeApiCall(apiUrl, payload, retries = 3, delay = 1000) {
        for (let i = 0; i < retries; i++) {
            try {
                const response = await fetch(apiUrl, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });

                if (!response.ok) {
                    throw new Error(`API responded with status: ${response.status}`);
                }

                const result = await response.json();

                if (result.candidates && result.candidates.length > 0) {
                    const part = result.candidates[0].content.parts[0];
                    if (part && part.text) {
                        return part.text; // This will be JSON string or plain text
                    }
                }
                
                // Handle cases where the response structure is unexpected
                let errorMsg = "Unexpected API response structure.";
                if (result.promptFeedback) {
                    errorMsg += ` Feedback: ${JSON.stringify(result.promptFeedback)}`;
                }
                throw new Error(errorMsg);

            } catch (error) {
                console.warn(`API call failed (attempt ${i + 1}/${retries}): ${error.message}`);
                if (i === retries - 1) {
                    // This was the last retry
                    throw error;
                }
                // Wait before retrying
                await new Promise(res => setTimeout(res, delay));
                delay *= 2; // Exponential backoff
            }
        }
        // This should not be reachable if retries > 0
        throw new Error("API call failed after all retries.");
    }

});