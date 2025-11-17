document.getElementById('job-form').addEventListener('submit', function(event) {
    event.preventDefault();
    let query = document.getElementById('query').value;
    let country = document.getElementById('country').value;
    fetchJob(query, country);
});

const fetchJob = async (query, country) => {
    let loadingPara = document.getElementById('loading');
    loadingPara.style.display = 'block';

    let queryParam = query.trim() === '' ? 'developer jobs India' : query.trim() + ' jobs India';
    queryParam = queryParam.replace(/\s+/g, '%20');

    let countryParam = country.trim() === '' ? 'IN' : country.trim();
    countryParam = countryParam.replace(/\s+/g, '%20');

    const url = `https://jsearch.p.rapidapi.com/search?query=${queryParam}&page=1&num_pages=5&country=${countryParam}&date_posted=all`;
    
    const options = {
        method: 'GET',
        headers: {
            'x-rapidapi-key': '36e4c994c2msh542846dcd4f6db1p1e5fb1jsn86f8d189850f',
            'x-rapidapi-host': 'jsearch.p.rapidapi.com'
        }
    };

    try {
        const response = await fetch(url, options);
        const result = await response.json();
        const resultArray = result.data;

        let output = ``;

        resultArray.forEach((job) => {

            // Clean description
            let safeDescription = job.job_description 
                ? job.job_description.replace(/`/g, "'") 
                : "No description available";

            output += `
            <div class="job-card">
                <div class="job-left">
                    <img src="${job.employer_logo ? job.employer_logo : 'https://via.placeholder.com/70'}">
                </div>

                <div class="job-right">
                    <h3 class="job-title">${job.job_title}</h3>

                    <p><strong>${job.employer_name}</strong></p>
                    <p><strong>Location:</strong> ${job.job_city || ''}, ${job.job_country || ''}</p>
                    <p><strong>CTC:</strong> ${job.job_salary_currency ? job.job_salary_currency : ''} 
                        ${job.job_salary_min ? job.job_salary_min + ' - ' + job.job_salary_max : 'Not Provided'}
                    </p>
                    <p><strong>Job Type:</strong> ${job.job_employment_type || 'N/A'}</p>

                    <p><strong>Company Website:</strong> 
                        <a href="${job.employer_website ? job.employer_website : '#'}" target="_blank">
                            ${job.employer_website || 'Not Available'}
                        </a>
                    </p>

                    <a href="${job.job_apply_link}" target="_blank" class="apply-btn">Apply Now</a>

                    <button class="pdf-btn"
                        onclick="downloadPDF(
                            '${job.job_title}',
                            '${job.employer_name}',
                            \`${safeDescription}\`,
                            '${job.job_apply_link}'
                        )">Job Description</button>
                </div>
            </div>`;
        });

        document.getElementById('job-results').innerHTML = output;
        loadingPara.style.display = 'none';

    } catch (error) {
        console.error(error);
        loadingPara.style.display = 'none';
    }
};


function downloadPDF(title, company, description, applyLink) {

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    let margin = 10;
    let y = 20;
    let lineHeight = 7;
    let pageHeight = doc.internal.pageSize.height;

    // Title
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(18);
    doc.text(title, margin, y);
    y += 15;

    // Company
    doc.setFontSize(14);
    doc.text(`Company: ${company}`, margin, y);
    y += 15;

    // Description header
    doc.setFont("Helvetica", "normal");
    doc.setFontSize(12);
    doc.text("Job Description:", margin, y);
    y += 10;

    // Wrap text into lines
    const lines = doc.splitTextToSize(description, 180);

    //Print each line safely (MULTI-PAGE SUPPORT)
    lines.forEach(line => {
        if (y > pageHeight - 20) {  
            doc.addPage();
            y = 20;
        }
        doc.text(line, margin, y);
        y += lineHeight;
    });

    // Make space for Apply link
    if (y > pageHeight - 20) {
        doc.addPage();
        y = 20;
    }

    // Apply link
    doc.setTextColor(0, 0, 255);
    doc.textWithLink("Click here to Apply", margin, y + 10, { url: applyLink });

    // Save file
    doc.save(`${title}.pdf`);
}
