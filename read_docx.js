import mammoth from 'mammoth';

mammoth.extractRawText({path: '../Proposal_2106175_NaufalAzharSyauqiiiii.docx'})
    .then(function(result){
        const text = result.value; // The raw text
        console.log(text);
    })
    .catch(function(err){
        console.error(err);
    });
