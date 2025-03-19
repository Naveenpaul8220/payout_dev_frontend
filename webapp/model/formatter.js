sap.ui.define([
], function () {
    "use strict";
    return {

        getFormatDate: function (oVal) {
            if (oVal) {
                var format = new Date(oVal);
                return format;
            }
        },

        setStatusColor: function (oVal) {
            if (oVal === "SUCCESS" || oVal === "Success") {
                var oIcon = "sap-icon://sys-enter-2";
                return oIcon;
            } else if (oVal === "FAILED") {
                var oIcon = "sap-icon://error";
                return oIcon;
            } else if (oVal === "RUNNING") {
                var oIcon = "sap-icon://information";
                return oIcon;
            }
        },

        setStatusState: function (oVal) {
            if (oVal === "SUCCESS" || oVal === "Success") {
                var oState = "Success";
                return oState;
            } else if (oVal === "FAILED") {
                var oState = "Error";
                return oState;
            } else if (oVal === "RUNNING") {
                var oState = "Information";
                return oState;
            }
        },

        PartnerDescription: function (oVal) {
            return oVal || "CI Designation";
        },

        formatDate: function (sDate) {
            if (!sDate) {
                return "";
            }

            // Ensure the date is in the expected format
            if (sDate.length !== 8) {
                return sDate;
            }

            var sYear = sDate.substring(0, 4);
            var sMonth = sDate.substring(4, 6);
            var sDay = sDate.substring(6, 8);

            return sMonth + "/" + sDay + "/" + sYear;
        },

        getIcon: function (sStatus) {
            if (sStatus === 'NEW') {
                return 'sap-icon://sys-enter-2';
            } else if (sStatus === 'UPDATE') {
                return 'sap-icon://error';
            } else if (sStatus === 'DELETE') {
                return 'sap-icon://error';
            } else {
                // Return a default icon if neither 'Success' nor 'Inprogress'
                return 'sap-icon://message-error';
            }
        },

        formatDateimport: function (iDate) {
            if (!iDate) {
                return "";
            }
            var oDate = new Date(1899, 11, 30);
            oDate.setDate(oDate.getDate() + iDate);
            var sYear = oDate.getFullYear();
            var sMonth = ("0" + (oDate.getMonth() + 1)).slice(-2);
            var sDay = ("0" + oDate.getDate()).slice(-2);
            return sMonth + "/" + sDay + "/" + sYear;
        },

        removeHtmlTags: function (sHtml) {
            if (sHtml) {
                return sHtml.replace(/<[^>]*>/g, '');
            }
            return sHtml;
        },

        formatName: function (name) {
            // Check if the name is an object or a string
            if (typeof name === "object" && name.givenName && name.familyName) {
                return `${name.givenName} ${name.familyName}`;
            } else if (typeof name === "string") {
                return name;
            }
            return "";
        },
        formatEmail: function (emails, mail) {
            // Check if emails is an array or if mail is directly provided
            if (Array.isArray(emails) && emails.length > 0) {
                return emails[0].value;
            } else if (mail) {
                return mail;
            }
            return "";
        },
        statusToColor: function (sStatus) {
            if (sStatus === "Active") {
                return "greenSwitch"; // Custom CSS class for the green color
            } else {
                return "redSwitch"; // Custom CSS class for the red color
            }
        },

        setStatusStateAudit: function (oVal) {
            if (oVal === "NEW") {
                var oState = "None";
                return oState;
            } else if (oVal === "DELETE") {
                var oState = "Error";
                return oState;
            } else if (oVal === "UPDATE") {
                var oState = "None";
                return oState;
            }
        },

        // formatDateOverall: function (sDate) {
        //     if (!sDate) return ""; // Return empty if date is null or undefined
        //     const date = new Date(sDate);
        //     const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are 0-based
        //     const day = String(date.getDate()).padStart(2, '0');
        //     const year = date.getFullYear();
        //     return `${month}/${day}/${year}`;
        // },

        formatDateOverall: function (sDate) {
            if (!sDate) return ""; // Return empty if date is null or undefined

            const date = new Date(sDate);
            const month = String(date.getUTCMonth() + 1).padStart(2, '0'); // Months are 0-based
            const day = String(date.getUTCDate()).padStart(2, '0');
            const year = date.getUTCFullYear();
            return `${month}/${day}/${year}`;
        },

        // formatDateOverall: function (sDate) {
        //     if (!sDate) return ""; // Return empty if date is null or undefined

        //     const date = new Date(sDate);
        //     return date.toLocaleDateString('en-US', {
        //         year: 'numeric',
        //         month: '2-digit',
        //         day: '2-digit'
        //     });
        // },



        formatDateTime: function (sDateTime) {
            if (!sDateTime) return ""; // Return empty if date is null or undefined

            // Remove milliseconds (after the dot) if present
            const trimmedDateTime = sDateTime.split(".")[0];

            // Parse date and time
            const date = new Date(trimmedDateTime);

            // Format components
            const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are 0-based
            const day = String(date.getDate()).padStart(2, '0');
            const year = date.getFullYear();
            const hours = String(date.getHours()).padStart(2, '0');
            const minutes = String(date.getMinutes()).padStart(2, '0');
            const seconds = String(date.getSeconds()).padStart(2, '0');

            return `${month}/${day}/${year} ${hours}:${minutes}:${seconds}`;
        },

        formatMonthYear: function (sMonthYear) {
            if (!sMonthYear) return ""; // Return empty if value is null or undefined

            // Replace hyphen with a slash
            return sMonthYear.replace("-", "/");
        },

        formatedYearMonth: function (sYearMonth) {
            if (!sYearMonth || sYearMonth.length !== 6) return ""; // Validate input length

            // Extract year and month
            const year = sYearMonth.slice(0, 4);
            const month = sYearMonth.slice(4, 6);
            return `${month}/${year}`;
        },

        formatAccMonth: function (sDate) {
            if (!sDate) return ""; // Return empty if date is null or undefined
        
            // Split the input and rearrange to MM/YYYY
            const [year, month] = sDate.split('-');
            return `${month}/${year}`;
        },        


        // formatCurrency: function (value) {
        //     if (!value) {
        //         return "";
        //     }

        //     //     const formattedAmount = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
        //     //     return formattedAmount.replace('$', '$ ');

        //     // Check if the value already contains a dollar sign
        //     const hasDollarSign = value.toString().trim().startsWith("$");

        //     // Remove the dollar sign if it exists
        //     const numericValue = hasDollarSign ? value.replace('$', '').trim() : value;

        //     // Parse the value as a float to ensure formatting works
        //     const amount = parseFloat(numericValue);

        //     // Format the number as currency
        //     const formattedAmount = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);

        //     // Return formatted value with a space after the dollar sign
        //     return formattedAmount.replace('$', '$ ');
        // },

        // formatCurrency: function (value) {
        //     if (value === null || value === undefined || value === "") {
        //         return "";
        //     }

        //     // Check if the value already contains a dollar sign
        //     const hasDollarSign = value.toString().trim().startsWith("$");

        //     // Remove the dollar sign if it exists
        //     const numericValue = hasDollarSign ? value.replace('$', '').trim() : value;

        //     // Parse the value as a float to ensure correct formatting
        //     const amount = parseFloat(numericValue);

        //     // Safeguard against invalid numbers
        //     if (isNaN(amount)) {
        //         return value; // Return the original value if parsing fails
        //     }

        //     // Format the number as currency
        //     const formattedAmount = new Intl.NumberFormat('en-US', { 
        //         style: 'currency', 
        //         currency: 'USD', 
        //         minimumFractionDigits: 2, 
        //         maximumFractionDigits: 2 
        //     }).format(amount);

        //     // Return formatted value with a space after the dollar sign
        //     return formattedAmount.replace('$', '$ ');
        // },

        formatCurrency: function (value) {
            if (value === null || value === undefined || value === "") {
                return "";
            }

            // Check if the value already contains a dollar sign
            const hasDollarSign = value.toString().trim().startsWith("$");

            // Remove the dollar sign if it exists
            const numericValue = hasDollarSign ? value.replace('$', '').trim() : value;

            // Parse the value as a float to ensure correct formatting
            const amount = parseFloat(numericValue);

            // Safeguard against invalid numbers
            if (isNaN(amount)) {
                return value; // Return the original value if parsing fails
            }

            // Format the number as currency
            const formattedAmount = new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: 'USD',
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            }).format(Math.abs(amount)); // Format the absolute value to avoid negative issues

            // Handle negative sign placement
            const result = amount < 0 ? `$ -${formattedAmount.slice(1)}` : formattedAmount.replace('$', '$ ');

            // Return the final formatted amount
            return result;
        },

        formatInterestPercentage: function (value) {
            if (value === null || value === undefined) {
                return ""; // Handle null or undefined values
            }
            const number = parseFloat(value);
            if (isNaN(number)) {
                return "Invalid Number"; // Handle invalid numbers
            }
            return number.toFixed(8); // Format to 8 decimal places
        },

        getMinRowCountforoModelProvisionGroupTableData: function (data) {
            return (!data || data.length === 0) ? 5 : data.length;
        },

        formatCurrencyProcess: function (value) {
            if (!value) {
                return "";
            }

            // Remove the dollar sign and commas
            let cleanedValue = value.toString().replace(/\$|,/g, ''); 

            // Convert the string to a number
            let numberValue = parseFloat(cleanedValue);

            // Format the number with two decimal places
            let formattedValue = numberValue.toFixed(2); 

            // Add the dollar sign and commas back
            let finalValue = "$ " + formattedValue.replace(/\B(?=(\d{3})+(?!\d))/g, ","); 

            return finalValue;
        },
        
    };
});