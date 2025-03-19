sap.ui.define([
    "sap/ui/core/mvc/Controller",
    'sap/ui/model/json/JSONModel',
    "sap/ui/core/BusyIndicator",
    'sap/m/MessageBox',
    "sap/ui/core/IntervalTrigger",
    'sap/ui/model/Filter',
    'sap/ui/model/FilterOperator',
    'payoutdev/model/formatter',
    "sap/ui/core/Fragment",

], function (Controller, JSONModel, BusyIndicator, MessageBox, IntervalTrigger, Filter, FilterOperator, formatter, Fragment) {
    "use strict";
    return Controller.extend("payoutdev.controller.dynamic_job_scheduler", {
        formatter: formatter,

        /**
         * Initializes the controller and sets up necessary data models and properties.
         *
         * @function
         * @private
         */
        onInit: function () {
            // Store reference to 'this' for later use
            var that = this;
// Get the current date
this.CurrentPage = 0;
this.PageSize = 100; // Assuming each page contains 100 records
this.getView().setModel(new JSONModel({
    currentRange: "Showing 0"
}), "oView");
            // Get the i18n resource bundle and global model from the owner component
            that.oResourceBundle = that.getOwnerComponent().getModel("i18n").getResourceBundle();
            that.globalModel = that.getOwnerComponent().getModel("globalModel");

            // Create a JSON model using the global model and set it to the view
            var oModel = new JSONModel(that.globalModel);
            oModel.setSizeLimit(500);
            that.getView().setModel(oModel, "oModel");

            // Extract URL from the global model and set it to 'URL' property
            that.URL = that.globalModel.URL;

            // Call function to load automated replication data
            that.onLoadAutomatingReplication();

            // Update clock (assuming it's a custom function for updating time-related information)
            that.updateClock();
            that.getPartnerIDStatement();
            // that.getOperatedStatementTrigger();
            // that.getNonOpStatementTrigger();

            // Load cron expression data
            that.onLoadCronExpression();
            // that._createQUILJSContainer();
            // that._createQuillJSContainerNOPS();
            // // Create a reference to the controller for use inside setInterval
            // var that = this;

            // // Set the refresh interval (in milliseconds)
            // var refreshInterval = 60000; // 5 seconds

            // var intervalId = setInterval(function() {
            //     // Call a function to refresh the table's data here
            //     that.onLoadAutomatingReplication();
            //   }, refreshInterval);
        },
     
        getPartnerIDStatement: function () {
            var that = this;
            $.ajax({
                url: that.URL + "/getPartnerIDStatement",
                type: 'GET',
                headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                },
                dataType: "json",
                async: true,
                contentType: 'application/json',
                success: function (data) {

                    var oModelGetPartnerIDStatement = new JSONModel(data);
                    that.getView().setModel(oModelGetPartnerIDStatement, "oModelGetPartnerIDStatement");
                },
                error: function (e) {
                    console.log("error: " + e);
                }
            });
        },

        onRefreshPostStatement: function(){
this.getOperatedStatementTrigger();
        },
        getOperatedStatementTrigger: function () {
            var that = this;
             // Show busy indicator during the asynchronous operation
             BusyIndicator.show(0);
             setTimeout(function () {
                 // Hide busy indicator after a delay
                 BusyIndicator.hide();
                 // Make AJAX request to update job scheduler
            $.ajax({
                url: that.URL + "/getOperatedStatementTrigger",
                type: 'GET',
                headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                },
                dataType: 'json',
                async: false,
                contentType: 'application/json',
                success: function (response) {
                        // Get the first element (latest by CREATED_AT)
                        var firstElement = response.data[0];

                        // Bind firstElement properties to UI5 controls
                        that.getView().byId("radioButtonGroupId").setSelectedIndex(
                            ["30", "60", "90", "120"].indexOf(firstElement.SCHEDULE_DURATION)
                        );

                        that.getView().byId("subject").setValue(firstElement.SUBJECT);
                        if (that.oQuill && firstElement.MAIL_BODY) {
                            that.oQuill.root.innerHTML = firstElement.MAIL_BODY; 
                        }

                        $.ajax({
                            url: that.URL + "/getStatmentLogsHeader",
                            type: 'GET',
                            headers: {
                                auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                            },
                            dataType: 'json',
                            async: false,
                            contentType: 'application/json',
                            success: function (response) {
                                    // Set the sorted data to the model
                                    var oModelGetOperatedStatementTrigger = new JSONModel(response);
                                    oModelGetOperatedStatementTrigger.setSizeLimit(500);
                                    that.getView().setModel(oModelGetOperatedStatementTrigger, "oModelGetOperatedStatementTrigger");      
                            },
                            error: function (e) {
                                console.log("error: " + e);
                            }
                        });
                        
                },
                error: function (e) {
                    console.log("error: " + e);
                }
            });
        });
        },

        getNonOpStatementTrigger: function () {
            var that = this;
            $.ajax({
                url: that.URL + "/getNonOpStatementTrigger",
                type: 'GET',
                headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                },
                dataType: 'json',
                async: true,
                contentType: 'application/json',
                success: function (response) {
                    response.data.map(element => {
                        if (element.MODIFIED_AT) {
                            const date = new Date(element.MODIFIED_AT);
                            element.MODIFIED_AT = date.toISOString().slice(0, 19).replace('T', ' ');
                        }
                    });
                    if (Array.isArray(response.data)) {
                        response.data.sort(function (a, b) {
                            var dateA = new Date(a.MODIFIED_AT);
                            var dateB = new Date(b.MODIFIED_AT);
                            return dateB - dateA; // descending order
                        });
                        var firstElement = response.data[0];
                        var oModelGetNonOpStatementTrigger = new sap.ui.model.json.JSONModel({ data: response.data });
                        that.getView().setModel(oModelGetNonOpStatementTrigger, "oModelGetNonOpStatementTrigger");
                        that.getView().byId("subjectNOPS").setValue(firstElement.SUBJECT);
                        if (that.oQuillNOPS) {
                            that.oQuillNOPS.clipboard.dangerouslyPasteHTML(firstElement.MAIL_BODY);
                        }
                    } else {
                        console.error("Received data is not an array:", response.data);
                    }
                },
                error: function (e) {
                    console.log("error: " + e);
                }
            });
        },

        /**
         * Updates a digital clock in the view with the current server time.
         *
         * @function
         * @private
         */
        updateClock: function () {
            var that = this;
            var sTextServerTime = that.oResourceBundle.getText("ServerTime");
            // Update the clock's time every second
            setInterval(function () {
                var now = new Date();
                //    var utcHours = now.getUTCHours();
                //    var ampm = utcHours >= 12 ? 'PM' : 'AM';
                //    utcHours = (utcHours % 12) || 12; // Convert to 12-hour format
                //    var utcMinutes = now.getUTCMinutes().toString().padStart(2, "0");
                //    var utcSeconds = now.getUTCSeconds().toString().padStart(2, "0");
                //    var utcTimeString = utcHours + ":" + utcMinutes + ":" + utcSeconds + " " + ampm;

                // Extract UTC components from the current date
                var utcYear = now.getUTCFullYear();
                var utcMonth = (now.getUTCMonth() + 1).toString().padStart(2, "0"); // Add 1 to the month because it's 0-indexed
                var utcDay = now.getUTCDate().toString().padStart(2, "0");
                var utcHours = now.getUTCHours().toString().padStart(2, "0");
                var utcMinutes = now.getUTCMinutes().toString().padStart(2, "0");
                var utcSeconds = now.getUTCSeconds().toString().padStart(2, "0");

                // Format the UTC date and time
                var utcDateTimeString = `${utcMonth}-${utcDay}-${utcYear} ${utcHours}:${utcMinutes}:${utcSeconds}`;

                // Set the UTC time with AM/PM in the view
                that.getView().byId("digitalClock").setText(sTextServerTime + " " + utcDateTimeString);
                // Set the UTC time with AM/PM in the view
                that.getView().byId("digitalClockk").setText(sTextServerTime + " " + utcDateTimeString);
            }.bind(that), 1000); // Update every 1000 milliseconds (1 second)
        },

        /**
         * Handles the search event, filtering the list based on task name and status.
         *
         * @function
         * @param {Object} oEvent - The event object triggered by the search action.
         * @private
         */
        onSearch: function (oEvent) {
            var aFilters = [];
            var sQuery = oEvent.getSource().getValue();

            // Apply filter for "TASK_NAME" if the search query is not empty
            if (sQuery && sQuery.length > 0) {
                var filter = new Filter("TASK_NAME", FilterOperator.Contains, sQuery);
                aFilters.push(filter);
            }

            // Update list binding for "TASK_NAME"
            var oList = this.byId("viewscheduling");
            var oBinding = oList.getBinding("items");
            oBinding.filter(aFilters, "Application");

            // Reset filters array for the next filter
            var aFilters = [];

            // Apply filter for "STATUS" if the search query is not empty
            var sQuery = oEvent.getSource().getValue();
            if (sQuery && sQuery.length > 0) {
                var filter = new Filter("STATUS", FilterOperator.Contains, sQuery);
                aFilters.push(filter);
            }

            // Update list binding for "STATUS"
            var oList = this.byId("viewscheduling");
            var oBinding = oList.getBinding("items");
            oBinding.filter(aFilters, "Application");
        },

        /**
         * Handles the submission of a cron expression for job scheduling.
         *
         * @function
         * @private
         */
        onCronSubmit: function () {
            var that = this;

            // Get the i18n resource bundle
            var sTextTransactionReplication = that.oResourceBundle.getText("TransactionReplication");
            var sTextRevenueTransaction = that.oResourceBundle.getText("RevenueTransaction");
            var sTexttablenameInterval = that.oResourceBundle.getText("tablenameInterval");
            var sTextSCH_ACDOCA_REPLICATION = that.oResourceBundle.getText("SCH_ACDOCA_REPLICATION");
            var sTextSCH_ACCT_DOC_REPLICATION = that.oResourceBundle.getText("SCH_ACCT_DOC_REPLICATION");

            // Get values from UI
            let TableName = that.TableName;
            let Cron = that.byId("cronexp").getValue();
            let dataArray = Cron.split("-");
            var CronYear = "&YEAR=" + dataArray[0];
            var CronMonth = "&MONTH=" + dataArray[1];
            var CronDay = "&DAY=" + dataArray[2];
            var CronDOW = "&DOW=" + dataArray[3];
            var CronHour = "&HOUR=" + dataArray[4];
            var CronMinute = "&MINUTE=" + dataArray[5];

            // Check if the entered cron expression and table name are valid
            if (dataArray.length === 6 && !TableName == "") {
                // Show busy indicator during the asynchronous operation
                BusyIndicator.show(0);
                setTimeout(function () {
                    // Hide busy indicator after a delay
                    BusyIndicator.hide();
                    // Make AJAX request to update job scheduler
                    jQuery.ajax({
                        type: "GET",
                        headers: {
                            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                        },
                        contentType: "application/json",
                        url: that.URL + `/prajobscheduler?EXEC_TYPE=Cron&CREATED_BY=${that.globalModel.userinfoo}&SCH_NAME=` + TableName + CronYear + CronMonth + CronDay + CronDOW + CronHour + CronMinute + "&SECOND=0",
                        dataType: "json",
                        async: false,
                        success: function (data) {
                            // // Update scheduler job names and procedure names for better clarity
                            // if (data.data[0].SCHEDULER_JOB_NAME === sTextSCH_ACDOCA_REPLICATION) {
                            //     data.data[0].SCHEDULER_JOB_NAME = sTextTransactionReplication
                            //     data.data[0].PROCEDURE_NAME = sTextTransactionReplication
                            // } if (data.data[1].SCHEDULER_JOB_NAME === sTextSCH_ACCT_DOC_REPLICATION) {
                            //     data.data[1].SCHEDULER_JOB_NAME = sTextRevenueTransaction
                            //     data.data[1].PROCEDURE_NAME = sTextRevenueTransaction
                            // }

                            // Modify procedure names based on conditions
                            data.data.forEach(element => {
                                if (element.SCHEDULER_JOB_NAME === "SCH_ACDOCA_DEV") {
                                    element.SCHEDULER_JOB_NAME = "Transaction Replication";
                                } else if (element.SCHEDULER_JOB_NAME === "SCH_ACCT_DOC_DEV") {
                                    element.SCHEDULER_JOB_NAME = "Revenue Replication";
                                } else if (element.SCHEDULER_JOB_NAME === "SCH_T8JQ_DEV") {
                                    element.SCHEDULER_JOB_NAME = "JV Owner Equity";
                                } else if (element.SCHEDULER_JOB_NAME === "SCH_T8JG_DEV") {
                                    element.SCHEDULER_JOB_NAME = "Investment Group";
                                } else if (element.SCHEDULER_JOB_NAME === "SCH_BUT000_DEV") {
                                    element.SCHEDULER_JOB_NAME = "BP General";
                                } else if (element.SCHEDULER_JOB_NAME === "SCH_MONTHLY_JOB") {
                                    element.SCHEDULER_JOB_NAME = "Monthly Process Monthly Job Scheduler";
                                    that.CRON = element.CRON;
                                    that.Interval = "Cron"
                                } else if (element.SCHEDULER_JOB_NAME === "SCH_QUARTERLY_JOB") {
                                    element.SCHEDULER_JOB_NAME = "Monthly Process Quarterly Job Scheduler";
                                    that.CRON = element.CRON;
                                    that.Interval = "Cron"
                                } else if (element.SCHEDULER_JOB_NAME === "SCH_T8JV_REPLICATION") {
                                    element.SCHEDULER_JOB_NAME = "Joint Venture";
                                } else if (element.SCHEDULER_JOB_NAME === "SCH_T8J9B_REPLICATION") {
                                    element.SCHEDULER_JOB_NAME = "Equity Description";
                                } else if (element.SCHEDULER_JOB_NAME === "SCH_CVI_CUST_LINK_REPLICATION") {
                                    element.SCHEDULER_JOB_NAME = "Assignment";
                                }
                            });

    //                         if (TableName == "SCH_MONTHLY_JOB") {
    //                             let accountingmonth = that.byId("getaccounting").getValue();
    //         // Split the input by " - "
    // const dates = accountingmonth.split(' - ');

    // // Extract the month and year for both dates
    // const firstDate = dates[0].split('/');
    // const secondDate = dates[1].split('/');

    // // Convert the extracted values to the desired format
    // const firstDateFormatted = firstDate[1] + firstDate[0];
    // const secondDateFormatted = secondDate[1] + secondDate[0];

    // // Return the concatenated result
    // const output = firstDateFormatted + '-' + secondDateFormatted;

    // let inputdata = {
    //     "SCHEDULED_INTERVAL": "Cron",
    //     "CRON_VALUE": that.CRON,
    //     "SCHEDULED_GROUP_MONTH": output,
    //     "CREATED_BY": that.globalModel.userinfoo
    // }

    // $.ajax({
    //     url: that.URL + "/postmonproschedulerinput",
    //     method: "POST",
    //     headers: {
    //         auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
    //     },
    //     contentType: "application/json",
    //     data: JSON.stringify(inputdata),
    //     success: function (response) {
    //        that.onLoadMonthlyProcessJob();
    //        MessageBox.success("Monthly Process Job Scheduled successfully")
    //     },
    //     error: function (error) {
    //         MessageBox.error(error.responseText);
    //     }
    // });
    //                         }

                            // Set the models for the view
                            var oModelJobCron = new JSONModel(data);
                            that.getView().setModel(oModelJobCron, "oModelJobCron");

                            var oModelCronExpression = new JSONModel(data);
                            that.getView().setModel(oModelCronExpression, "oModelCronExpression");
                        },
                        error: function (e) {
                            console.log("error: " + e);
                        },
                    });
                });
            } else {
                // Show a warning message if the cron expression or table name is invalid
                MessageBox.warning(sTexttablenameInterval);
            }
        },
        _createQUILJSContainer: function () {
            var oVBox = this.byId("QuilJSimplement1");
            if (!document.getElementById('editor')) {
                var oHtml = new sap.ui.core.HTML({
                    content: '<div id="editor" style="height: 200px;"></div>',  
                    afterRendering: function () {
                        this._initializeQuillJS();
                    }.bind(this)
                });
                oVBox.addItem(oHtml);
            }
            else{
               
            }
 
        },
        _createQuillJSContainerNOPS: function () {
            var oVBox = this.byId("QuillEditorContainerNOPS");
        if (!document.getElementById('quillEditorNOPS')) {
           
       
            var oHtml = new sap.ui.core.HTML({
                content: '<div id="quillEditorNOPS" style="height: 200px;"></div>',
                afterRendering: function () {
                    this._initializeQuillJSNOPS();
                }.bind(this)
            });
            oVBox.addItem(oHtml);
        }
        },
        _initializeQuillJSNOPS: function () {
            const container = document.getElementById('quillEditorNOPS');
       
            if (container) {
                this.oQuillNOPS = new Quill(container, {
                    theme: 'snow',
                    modules: {
                        toolbar: [
                            ['bold', 'italic', 'underline', 'strike'],
                            ['link', 'image', 'code-block'],
                            [{ 'header': 1 }, { 'header': 2 }],
                            [{ 'list': 'ordered' }, { 'list': 'bullet' }],
                            [{ 'script': 'sub' }, { 'script': 'super' }],
                            [{ 'indent': '-1' }, { 'indent': '+1' }],
                            [{ 'direction': 'rtl' }],
                            [{ 'size': ['small', false, 'large', 'huge'] }],
                            [{ 'color': [] }, { 'background': [] }],
                            [{ 'font': [] }],
                            [{ 'align': [] }],
                            ['clean']
                        ]
                    }
                });
                container.__quill = this.oQuillNOPS
                ;
            }
        },
       
        _initializeQuillJS: function () {
            const container = document.getElementById('editor');
            if (container) {
                this.oQuill = new Quill(container, {
                    theme: 'snow',  
                    modules: {
                        toolbar: [
                            ['bold', 'italic', 'underline', 'strike'],
                            ['link', 'image', 'code-block'],
                            [{ 'header': 1 }, { 'header': 2 }],
                            [{ 'list': 'ordered' }, { 'list': 'bullet' }],
                            [{ 'script': 'sub' }, { 'script': 'super' }],
                            [{ 'indent': '-1' }, { 'indent': '+1' }],
                            [{ 'direction': 'rtl' }],
                            [{ 'size': ['small', false, 'large', 'huge'] }],
                            [{ 'color': [] }, { 'background': [] }],
                            [{ 'font': [] }],
                            [{ 'align': [] }],
                            ['clean']
                        ]
                    }
                });
                container.__quill = this.oQuill;
            }
        },  
            
        /**
 * Navigates to the "RouteAutomatingReplication" route using the SAPUI5 Router.
 *
 * @function
 * @private
 */
        OnViewScheduling: function () {
            // Get the router for the UI component
            var oRouter = sap.ui.core.UIComponent.getRouterFor(this);

            // Navigate to the specified route
            oRouter.navTo("RouteAutomatingReplication");
        },

        /**
         * Handles the change event when the user selects a scheduling interval option.
         *
         * @function
         * @param {object} oEvent - The event object containing information about the change.
         * @private
         */
        onChangeEvery: function (oEvent) {
            // Get the selected value from the event parameters
            var onEvery = oEvent.getParameters().value;

            // Map the selected value to a cron-like expression
            if (onEvery === "1 Minute") {
                onEvery = "&MINUTE=*/1";
            } else if (onEvery === "2 Minutes") {
                onEvery = "&MINUTE=*/2";
            } else if (onEvery === "3 Minutes") {
                onEvery = "&MINUTE=*/3";
            } else if (onEvery === "5 Minutes") {
                onEvery = "&MINUTE=*/5";
            } else if (onEvery === "10 Minutes") {
                onEvery = "&MINUTE=*/10";
            } else if (onEvery === "15 Minutes") {
                onEvery = "&MINUTE=*/15";
            } else if (onEvery === "30 Minutes") {
                onEvery = "&MINUTE=*/30";
            } else if (onEvery === "1 Hour") {
                onEvery = "&HOUR=*/1&MINUTE=0";
            } else if (onEvery === "3 Hours") {
                onEvery = "&HOUR=*/3&MINUTE=0";
            } else if (onEvery === "6 Hours") {
                onEvery = "&HOUR=*/6&MINUTE=0";
            } else if (onEvery === "12 Hours") {
                onEvery = "&HOUR=*/12&MINUTE=0";
            } else if (onEvery === "1 Day") {
                onEvery = "&HOUR=*/23&MINUTE=0";
            } else if (onEvery === "1 Week") {
                onEvery = "&DAY=*/1&DOW=sun&HOUR=0&MINUTE=0";
                // } else if (onEvery === "1 Month") {
                //     onEvery = "&MONTH=*/1&DAY=0&DOW=0&HOUR=0&MINUTE=0";
            }

            // Store the resulting cron-like expression for later use
            this.onEvery = onEvery;
        },

        /**
         * Handles the submission of a scheduling interval for a specific table.
         *
         * @function
         * @private
         */
        onEverySubmit: function () {
            var that = this;

            // Get the i18n resource bundle
            var sTextTransactionReplication = that.oResourceBundle.getText("TransactionReplication");
            var sTextRevenueTransaction = that.oResourceBundle.getText("RevenueTransaction");
            var sTexttablenameInterval = that.oResourceBundle.getText("tablenameInterval");
            var sTextSCH_ACDOCA_REPLICATION = that.oResourceBundle.getText("SCH_ACDOCA_REPLICATION");
            var sTextSCH_ACCT_DOC_REPLICATION = that.oResourceBundle.getText("SCH_ACCT_DOC_REPLICATION");

            // Get the table name and scheduling interval
            let TableName = that.TableName;
            let onEvery = that.onEvery;
            
            // Check if the table name is provided
            if (!TableName == "" && onEvery) {
                if (TableName == "SCH_MONTHLY_JOB") {
                    
                    if (that.monthlyinterval === undefined || that.monthlyinterval === "None") {
                        MessageBox.warning("Please select the Interval");
                    }
                    if (that.monthlyinterval == "MONTHLY") {
                        that.ScheduleURL = that.URL + `/prajobscheduler?EXEC_TYPE=Every&CREATED_BY=${that.globalModel.userinfoo}&SCH_NAME=SCH_MONTHLY_JOB` + onEvery + "&SECOND=0"
                        that.scheduleInterval = "Every Monthly",
                        that.Interval = "MONTHLY"
                    }
                    if (that.monthlyinterval == "QUARTERLY") {
                        that.ScheduleURL = that.URL + `/prajobscheduler?EXEC_TYPE=Every&CREATED_BY=${that.globalModel.userinfoo}&SCH_NAME=SCH_QUARTERLY_JOB` + onEvery + "&SECOND=0"
                        that.scheduleInterval = "Every Quarterly",
                        that.Interval = "QUARTERLY"
                    }
                    if (that.ScheduleURL) {
                    BusyIndicator.show(0);
                setTimeout(function () {
                    BusyIndicator.hide();

                    // Send an AJAX request to the server with the scheduling interval and table name
                    jQuery.ajax({
                        type: "GET",
                        headers: {
                            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                        },
                        contentType: "application/json",
                        url: that.ScheduleURL,
                        dataType: "json",
                        async: false,
                        success: function (data) {
                           
                            // Modify procedure names based on conditions
                            data.data.forEach(element => {
                                if (element.SCHEDULER_JOB_NAME === "SCH_ACDOCA_DEV") {
                                    element.SCHEDULER_JOB_NAME = "Transaction Replication";
                                } else if (element.SCHEDULER_JOB_NAME === "SCH_ACCT_DOC_DEV") {
                                    element.SCHEDULER_JOB_NAME = "Revenue Replication";
                                } else if (element.SCHEDULER_JOB_NAME === "SCH_T8JQ_DEV") {
                                    element.SCHEDULER_JOB_NAME = "JV Owner Equity";
                                } else if (element.SCHEDULER_JOB_NAME === "SCH_T8JG_DEV") {
                                    element.SCHEDULER_JOB_NAME = "Investment Group";
                                } else if (element.SCHEDULER_JOB_NAME === "SCH_BUT000_DEV") {
                                    element.SCHEDULER_JOB_NAME = "BP General";
                                } else if (element.SCHEDULER_JOB_NAME === "SCH_MONTHLY_JOB") {
                                    element.SCHEDULER_JOB_NAME = "Monthly Process Monthly Job Scheduler";
                                    that.MonthlyCRON = element.CRON;
                                } else if (element.SCHEDULER_JOB_NAME === "SCH_QUARTERLY_JOB") {
                                    element.SCHEDULER_JOB_NAME = "Monthly Process Quarterly Job Scheduler";
                                    that.QuartCRON = element.CRON;
                                } else if (element.SCHEDULER_JOB_NAME === "SCH_T8JV_REPLICATION") {
                                    element.SCHEDULER_JOB_NAME = "Joint Venture";
                                } else if (element.SCHEDULER_JOB_NAME === "SCH_T8J9B_REPLICATION") {
                                    element.SCHEDULER_JOB_NAME = "Equity Description";
                                } else if (element.SCHEDULER_JOB_NAME === "SCH_CVI_CUST_LINK_REPLICATION") {
                                    element.SCHEDULER_JOB_NAME = "Assignment";
                                }
                            });
                            // Set the response data as models for the view
                            var oModelJobEvery = new JSONModel(data);
                            that.getView().setModel(oModelJobEvery, "oModelJobEvery");
                            var oModelCronExpression = new JSONModel(data);
                            that.getView().setModel(oModelCronExpression, "oModelCronExpression");
    if (that.monthlyinterval == "MONTHLY") {
        that.CRON_Value = that.MonthlyCRON
    } if (that.monthlyinterval == "QUARTERLY") {
        that.CRON_Value = that.QuartCRON
    }
    
const inputdata = {
    "SCHEDULED_INTERVAL": that.scheduleInterval,
    "CRON_VALUE": that.CRON_Value,
    "INTERVAL": that.Interval,
    "CREATED_BY": that.globalModel.userinfoo
}
    $.ajax({
        url: that.URL + "/postmonproschedulerinput",
        method: "POST",
        headers: {
            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
        },
        contentType: "application/json",
        data: JSON.stringify(inputdata),
        success: function (response) {
           that.onLoadMonthlyProcessJob();
           MessageBox.success("Monthly Process Job Scheduled successfully")
        },
        error: function (error) {
            MessageBox.error(error.responseText);
        }
    });

    // let inputdata = {
    //     "SCHEDULED_INTERVAL": "Every",
    //     "CRON_VALUE": that.CRON,
    //     "SCHEDULED_GROUP_MONTH": output,
    //     "CREATED_BY": that.globalModel.userinfoo
    // }

    // $.ajax({
    //     url: that.URL + "/postmonproschedulerinput",
    //     method: "POST",
    //     headers: {
    //         auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
    //     },
    //     contentType: "application/json",
    //     data: JSON.stringify(inputdata),
    //     success: function (response) {
    //        that.onLoadMonthlyProcessJob();
    //        MessageBox.success("Monthly Process Job Scheduled successfully")
    //     },
    //     error: function (error) {
    //         MessageBox.error(error.responseText);
    //     }
    // });
   //                         }
                        },
                        error: function (e) {
                            MessageBox.error(e.responseText);
                        },
                    });
                });
                }} else {
                BusyIndicator.show(0);
                setTimeout(function () {
                    BusyIndicator.hide();

                    // Send an AJAX request to the server with the scheduling interval and table name
                    jQuery.ajax({
                        type: "GET",
                        headers: {
                            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                        },
                        contentType: "application/json",
                        url: that.URL + `/prajobscheduler?EXEC_TYPE=Every&CREATED_BY=${that.globalModel.userinfoo}&SCH_NAME=` + TableName + onEvery + "&SECOND=0",
                        dataType: "json",
                        async: false,
                        success: function (data) {
                            // // Update scheduler job names and procedure names based on the response
                            // if (data.data[1].SCHEDULER_JOB_NAME === sTextSCH_ACDOCA_REPLICATION) {
                            //     data.data[1].SCHEDULER_JOB_NAME = sTextTransactionReplication
                            //     data.data[1].PROCEDURE_NAME = sTextTransactionReplication
                            // } if (data.data[0].SCHEDULER_JOB_NAME === sTextSCH_ACCT_DOC_REPLICATION) {
                            //     data.data[0].SCHEDULER_JOB_NAME = sTextRevenueTransaction
                            //     data.data[0].PROCEDURE_NAME = sTextRevenueTransaction
                            // }

                            // Modify procedure names based on conditions
                            data.data.forEach(element => {
                                if (element.SCHEDULER_JOB_NAME === "SCH_ACDOCA_DEV") {
                                    element.SCHEDULER_JOB_NAME = "Transaction Replication";
                                } else if (element.SCHEDULER_JOB_NAME === "SCH_ACCT_DOC_DEV") {
                                    element.SCHEDULER_JOB_NAME = "Revenue Replication";
                                } else if (element.SCHEDULER_JOB_NAME === "SCH_T8JQ_DEV") {
                                    element.SCHEDULER_JOB_NAME = "JV Owner Equity";
                                } else if (element.SCHEDULER_JOB_NAME === "SCH_T8JG_DEV") {
                                    element.SCHEDULER_JOB_NAME = "Investment Group";
                                } else if (element.SCHEDULER_JOB_NAME === "SCH_BUT000_DEV") {
                                    element.SCHEDULER_JOB_NAME = "BP General";
                                } else if (element.SCHEDULER_JOB_NAME === "SCH_MONTHLY_JOB") {
                                    element.SCHEDULER_JOB_NAME = "Monthly Process Monthly Job Scheduler";
                                    that.CRON = element.CRON;
                                    that.Interval = "Every Monthly"
                                } else if (element.SCHEDULER_JOB_NAME === "SCH_QUARTERLY_JOB") {
                                    element.SCHEDULER_JOB_NAME = "Monthly Process Quarterly Job Scheduler";
                                    that.CRON = element.CRON;
                                    that.Interval = "Every Quarterly"
                                } else if (element.SCHEDULER_JOB_NAME === "SCH_T8JV_REPLICATION") {
                                    element.SCHEDULER_JOB_NAME = "Joint Venture";
                                } else if (element.SCHEDULER_JOB_NAME === "SCH_T8J9B_REPLICATION") {
                                    element.SCHEDULER_JOB_NAME = "Equity Description";
                                } else if (element.SCHEDULER_JOB_NAME === "SCH_CVI_CUST_LINK_REPLICATION") {
                                    element.SCHEDULER_JOB_NAME = "Assignment";
                                }
                            });
                            // Set the response data as models for the view
                            var oModelJobEvery = new JSONModel(data);
                            that.getView().setModel(oModelJobEvery, "oModelJobEvery");
                            var oModelCronExpression = new JSONModel(data);
                            that.getView().setModel(oModelCronExpression, "oModelCronExpression");

                        //    if (TableName == "SCH_MONTHLY_JOB") {
    //                             let accountingmonth = that.byId("getaccounting").getValue();
    //         // Split the input by " - "
    // const dates = accountingmonth.split(' - ');

    // // Extract the month and year for both dates
    // const firstDate = dates[0].split('/');
    // const secondDate = dates[1].split('/');

    // // Convert the extracted values to the desired format
    // const firstDateFormatted = firstDate[1] + firstDate[0];
    // const secondDateFormatted = secondDate[1] + secondDate[0];

    // // Return the concatenated result
    // const output = firstDateFormatted + '-' + secondDateFormatted;

    // let inputdata = {
    //     "SCHEDULED_INTERVAL": "Every",
    //     "CRON_VALUE": that.CRON,
    //     "SCHEDULED_GROUP_MONTH": output,
    //     "CREATED_BY": that.globalModel.userinfoo
    // }

    // $.ajax({
    //     url: that.URL + "/postmonproschedulerinput",
    //     method: "POST",
    //     headers: {
    //         auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
    //     },
    //     contentType: "application/json",
    //     data: JSON.stringify(inputdata),
    //     success: function (response) {
    //        that.onLoadMonthlyProcessJob();
    //        MessageBox.success("Monthly Process Job Scheduled successfully")
    //     },
    //     error: function (error) {
    //         MessageBox.error(error.responseText);
    //     }
    // });
   //                         }
                        },
                        error: function (e) {
                            console.log("error: " + e);
                        },
                    });
                });
            }
            } else {
                // Display a warning if the table name is not provided
                MessageBox.warning(sTexttablenameInterval);
            }
        },

        onPressSchedule: function(){
            let that = this;
    //         let accountingmonth = that.byId("getaccounting").getValue();
    //         // Split the input by " - "
    // const dates = accountingmonth.split(' - ');

    // // Extract the month and year for both dates
    // const firstDate = dates[0].split('/');
    // const secondDate = dates[1].split('/');

    // // Convert the extracted values to the desired format
    // const firstDateFormatted = firstDate[1] + firstDate[0];
    // const secondDateFormatted = secondDate[1] + secondDate[0];

    // // Return the concatenated result
    // const output = firstDateFormatted + '-' + secondDateFormatted;

    if (that.monthlyinterval == undefined && "None") {
        MessageBox.warning("Please select the Interval")
    } else {
    let inputdata = {
        "SCHEDULED_INTERVAL": that.Interval,
        "CRON_VALUE": that.CRON,
        "INTERVAL": that.monthlyinterval,
        // "SCHEDULED_GROUP_MONTH": output,
        "CREATED_BY": that.globalModel.userinfoo
    }

    $.ajax({
        url: that.URL + "/postmonproschedulerinput",
        method: "POST",
        headers: {
            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
        },
        contentType: "application/json",
        data: JSON.stringify(inputdata),
        success: function (response) {
           that.onLoadMonthlyProcessJob();
           MessageBox.success("Monthly Process Job Scheduled successfully")
        },
        error: function (error) {
            MessageBox.error(error.responseText);
        }
    });
}
        },
       
        /**
         * Handles the change event of the table name selection.
         * Converts user-friendly table names into internal representation for further processing.
         *
         * @param {Object} oEvent - The event object containing information about the table name change.
         * @function
         * @private
         */
        onChangeTableName: function (oEvent) {
           
            var that = this;
            // Get the i18n resource bundle
            var sTextTransactionReplication = that.oResourceBundle.getText("TransactionReplication");
            var sTextRevenueTransaction = that.oResourceBundle.getText("RevenueTransaction");
            var sTextSCH_ACDOCA_REPLICATION = that.oResourceBundle.getText("SCH_ACDOCA_REPLICATION");
            var sTextSCH_ACCT_DOC_REPLICATION = that.oResourceBundle.getText("SCH_ACCT_DOC_REPLICATION");
 
            // Get the selected table name from the event parameters
            var TableName = oEvent.getParameters().value;
            // console.log("TableName", TableName);
            // Convert user-friendly table names into internal representation
            if (TableName === "Transaction Replication") {
                TableName = "SCH_ACDOCA_DEV";
            } else if (TableName === "Revenue Replication") {
                TableName = "SCH_ACCT_DOC_DEV";
            } else if (TableName === "JV Owner Equity") {
                TableName = "SCH_T8JQ_DEV";
            } else if (TableName === "Investment Group") {
                TableName = "SCH_T8JG_DEV";
            } else if (TableName === "BP General") {
                TableName = "SCH_BUT000_DEV";
            } else if (TableName === "Operator Payout Statement") {
                that.getOperatedStatementTrigger();
                that._createQUILJSContainer();
               
                TableName = "OPS";
            } else if (TableName === "Non-Operator Payout Statement") {
                 that._createQuillJSContainerNOPS();
                that.getNonOpStatementTrigger();
                TableName = "NOPS";
            } else if (TableName === "Monthly Process Job Scheduler") {
                TableName = "SCH_MONTHLY_JOB";
                that.onLoadMonthlyProcessJob();
            } else if (TableName === "Joint Venture") {
                TableName = "SCH_T8JV_REPLICATION";
            } else if (TableName === "Equity Description") {
                TableName = "SCH_T8J9B_REPLICATION";
            } else if (TableName === "Assignment") {
                TableName = "SCH_CVI_CUST_LINK_REPLICATION";
            }
 
            // Store the internal representation of the table name for further processing
            this.TableName = TableName;
 
            // Get references to the elements by their IDs
            var oViewSchedulingPage = that.byId("ViewSchedulingPage");
            var oWhentoexecutePage = that.byId("WhentoexecutePage");
            var oObjectPageSectionNOPS = that.byId("ObjectPageSectionNOPS");
            var oObjectPageSectionNOPS2 = that.byId("ObjectPageSectionNOPS2");
            var oObjectPageSectionOPS = that.byId("ObjectPageSectionOPS");
            var oObjectPageSectionOPS2 = that.byId("ObjectPageSectionOPS2");
            var ObjectPageSectionMJS = that.byId("ObjectPageSectionMJS");
            var page = that.byId("page");
            var footerbar = that.byId("footerbar");
            let accountingmonth = that.byId("accountingmonth")
            // let schedulebutton = that.byId("schedulebutton")
            // Check the selected value and set the visibility accordingly
            if (TableName === "OPS") {
                oViewSchedulingPage.setVisible(false);
                oWhentoexecutePage.setVisible(false);
                oObjectPageSectionOPS.setVisible(true);
                oObjectPageSectionOPS2.setVisible(true);
                oObjectPageSectionNOPS.setVisible(false);
                oObjectPageSectionNOPS2.setVisible(false);
                ObjectPageSectionMJS.setVisible(false);
                page.setVisible(false);
                footerbar.setVisible(false);
            } else if (TableName === "NOPS") {
                oViewSchedulingPage.setVisible(false);
                oWhentoexecutePage.setVisible(false);
                oObjectPageSectionOPS.setVisible(false);
                oObjectPageSectionOPS2.setVisible(false);
                oObjectPageSectionNOPS.setVisible(true);
                oObjectPageSectionNOPS2.setVisible(true);
                ObjectPageSectionMJS.setVisible(false);
                page.setVisible(false);
                footerbar.setVisible(false);
            } else if (TableName === "SCH_MONTHLY_JOB") {
                oViewSchedulingPage.setVisible(false);
                oWhentoexecutePage.setVisible(true);
                oObjectPageSectionOPS.setVisible(false);
                oObjectPageSectionOPS2.setVisible(false);
                oObjectPageSectionNOPS.setVisible(false);
                oObjectPageSectionNOPS2.setVisible(false);
                ObjectPageSectionMJS.setVisible(true);
                // page.setVisible(true);
                footerbar.setVisible(true);
                accountingmonth.setVisible(true);
                // schedulebutton.setVisible(true);
            } else {
                oViewSchedulingPage.setVisible(true);
                oWhentoexecutePage.setVisible(true);
                oObjectPageSectionOPS.setVisible(false);
                oObjectPageSectionOPS2.setVisible(false);
                oObjectPageSectionNOPS.setVisible(false);
                oObjectPageSectionNOPS2.setVisible(false);
                ObjectPageSectionMJS.setVisible(false);
                page.setVisible(false);
                footerbar.setVisible(false);
                accountingmonth.setVisible(false);
                // schedulebutton.setVisible(false);
            }
 
            this.onSetSelectItemsForEdit();
        },
        /**
         * Handles the selection change event of the radio button related to days of the week (DOW).
         * Controls the availability and selection of options in a dropdown based on the selected radio button option.
         *
         * @param {Object} oEvent - The event object containing information about the radio button selection change.
         * @function
         * @private
         */
        onRadioSelectDOW: function (oEvent) {
            // Get a reference to the dropdown for days of the week
            var day1 = this.getView().byId("day1");

            // Get the index of the selected item in the radio button options
            //var oSelectedItem = oEvent.getParameters().selectedIndex;
            var oSelectedItem = this.getView().byId("radiobutton5").getSelectedIndex();

            // Check the selected index and perform actions accordingly
            if (oSelectedItem === 0) {
                // Loop through the options and select them
                day1.getDomRef().querySelectorAll("option[selected]").forEach(function (option) {
                    option.selected = true;
                });

                // Disable all options in the dropdown
                var aOptions = day1.getDomRef().options;
                for (var i = 0; i < aOptions.length; i++) {
                    aOptions[i].disabled = true;
                }
            }
            if (oSelectedItem === 1) {
                // Loop through the options and unselect them
                day1.getDomRef().querySelectorAll("option[selected]").forEach(function (option) {
                    option.selected = false;
                });

                // Enable all options in the dropdown
                var aOptions = day1.getDomRef().options;
                for (var i = 0; i < aOptions.length; i++) {
                    aOptions[i].disabled = false;
                }
            }
        },

        /**
         * Handles the selection change event of the radio button related to months.
         * Controls the availability and selection of options in a dropdown based on the selected radio button option.
         *
         * @param {Object} oEvent - The event object containing information about the radio button selection change.
         * @function
         * @private
         */
        onRadioSelectMonths: function (oEvent) {
            // Get a reference to the dropdown for months
            var months1 = this.getView().byId("months1");

            // Get the index of the selected item in the radio button options
            // var oSelectedItem = oEvent.getParameters().selectedIndex;
            var oSelectedItem = this.getView().byId("radiobutton4").getSelectedIndex();

            // Check the selected index and perform actions accordingly
            if (oSelectedItem === 0) {
                // Loop through the options and select them
                months1.getDomRef().querySelectorAll("option[selected]").forEach(function (option) {
                    option.selected = true;
                });

                // Disable all options in the dropdown
                var aOptions = months1.getDomRef().options;
                for (var i = 0; i < aOptions.length; i++) {
                    aOptions[i].disabled = true;
                }
            }
            if (oSelectedItem === 1) {
                // Loop through the options and unselect them
                months1.getDomRef().querySelectorAll("option[selected]").forEach(function (option) {
                    option.selected = false;
                });

                // Enable all options in the dropdown
                var aOptions = months1.getDomRef().options;
                for (var i = 0; i < aOptions.length; i++) {
                    aOptions[i].disabled = false;
                }
            }
        },

        /**
         * Handles the selection change event of the radio button related to days.
         * Controls the availability and selection of options in three different dropdowns based on the selected radio button option.
         *
         * @param {Object} oEvent - The event object containing information about the radio button selection change.
         * @function
         * @private
         */
        onRadioSelectDays: function (oEvent) {
            // Get references to the dropdowns for days
            var days1 = this.getView().byId("days1");
            var days2 = this.getView().byId("days2");
            var days3 = this.getView().byId("days3");

            // Get the index of the selected item in the radio button options
            // var oSelectedItem = oEvent.getParameters().selectedIndex;
            var oSelectedItem = this.getView().byId("radiobutton3").getSelectedIndex();

            // Check the selected index and perform actions accordingly
            if (oSelectedItem === 0) {
                // Loop through the options and select them
                days1.getDomRef().querySelectorAll("option[selected]").forEach(function (option) {
                    option.selected = true;
                });
                var aOptions = days1.getDomRef().options;
                for (var i = 0; i < aOptions.length; i++) {
                    aOptions[i].disabled = true;
                }

                // Loop through the options and select them
                days2.getDomRef().querySelectorAll("option[selected]").forEach(function (option) {
                    option.selected = true;
                });
                var aOptions = days2.getDomRef().options;
                for (var i = 0; i < aOptions.length; i++) {
                    aOptions[i].disabled = true;
                }

                // Loop through the options and select them
                days3.getDomRef().querySelectorAll("option[selected]").forEach(function (option) {
                    option.selected = true;
                });
                var aOptions = days3.getDomRef().options;
                for (var i = 0; i < aOptions.length; i++) {
                    aOptions[i].disabled = true;
                }
            }
            if (oSelectedItem === 1) {
                // Loop through the options and unselect them
                days1.getDomRef().querySelectorAll("option[selected]").forEach(function (option) {
                    option.selected = false;
                });
                var aOptions = days1.getDomRef().options;
                for (var i = 0; i < aOptions.length; i++) {
                    aOptions[i].disabled = false;
                }

                // Loop through the options and unselect them
                days2.getDomRef().querySelectorAll("option[selected]").forEach(function (option) {
                    option.selected = false;
                });
                var aOptions = days2.getDomRef().options;
                for (var i = 0; i < aOptions.length; i++) {
                    aOptions[i].disabled = false;
                }

                // Loop through the options and unselect them
                days3.getDomRef().querySelectorAll("option[selected]").forEach(function (option) {
                    option.selected = false;
                });
                var aOptions = days3.getDomRef().options;
                for (var i = 0; i < aOptions.length; i++) {
                    aOptions[i].disabled = false;
                }
            }
        },

        /**
         * Handles the selection change event of the radio button related to hours.
         * Controls the availability and selection of options in two different dropdowns based on the selected radio button option.
         *
         * @param {Object} oEvent - The event object containing information about the radio button selection change.
         * @function
         * @private
         */
        onRadioSelectHours: function (oEvent) {
            // Get references to the dropdowns for hours
            var hour1 = this.byId("hour1");
            var hour2 = this.byId("hour2");

            // Get the index of the selected item in the radio button options
            // var oSelectedItem = oEvent.getParameters().selectedIndex;
            var oSelectedItem = this.getView().byId("radiobutton2").getSelectedIndex();

            // Check the selected index and perform actions accordingly
            if (oSelectedItem === 0) {
                // Loop through the options and select them
                hour1.getDomRef().querySelectorAll("option[selected]").forEach(function (option) {
                    option.selected = true;
                });
                var aOptions = hour1.getDomRef().options;
                for (var i = 0; i < aOptions.length; i++) {
                    aOptions[i].disabled = true;
                }

                // Loop through the options and select them
                hour2.getDomRef().querySelectorAll("option[selected]").forEach(function (option) {
                    option.selected = true;
                });
                var aOptions = hour2.getDomRef().options;
                for (var i = 0; i < aOptions.length; i++) {
                    aOptions[i].disabled = true;
                }
            }
            if (oSelectedItem === 1) {

                // Loop through the options and unselect them
                hour1.getDomRef().querySelectorAll("option[selected]").forEach(function (option) {
                    option.selected = false;
                });
                var aOptions = hour1.getDomRef().options;
                for (var i = 0; i < aOptions.length; i++) {
                    aOptions[i].disabled = false;
                }

                // Loop through the options and unselect them
                hour2.getDomRef().querySelectorAll("option[selected]").forEach(function (option) {
                    option.selected = false;
                });
                var aOptions = hour2.getDomRef().options;
                for (var i = 0; i < aOptions.length; i++) {
                    aOptions[i].disabled = false;
                }
            }
        },

        /**
         * Handles the selection change event of the radio button related to minutes.
         * Controls the availability and selection of options in multiple dropdowns based on the selected radio button option.
         *
         * @param {Object} oEvent - The event object containing information about the radio button selection change.
         * @function
         * @private
         */
        onRadioSelectMinute: function (oEvent) {
            // Get references to the dropdowns for minutes
            var minute1 = this.getView().byId("minute1");
            var minute2 = this.getView().byId("minute2");
            var minute3 = this.getView().byId("minute3");
            var minute4 = this.getView().byId("minute4");
            var minute5 = this.getView().byId("minute5");

            // Get the index of the selected item in the radio button options
            // var oSelectedItem = oEvent.getParameters().selectedIndex;
            var oSelectedItem = this.getView().byId("radiobutton1").getSelectedIndex();

            // Check the selected index and perform actions accordingly
            if (oSelectedItem === 0) {
                // Loop through the options and select them
                minute1.getDomRef().querySelectorAll("option[selected]").forEach(function (option) {
                    option.selected = true;
                });
                var aOptions = minute1.getDomRef().options;
                for (var i = 0; i < aOptions.length; i++) {
                    aOptions[i].disabled = true;
                }

                // Loop through the options and select them
                minute2.getDomRef().querySelectorAll("option[selected]").forEach(function (option) {
                    option.selected = true;
                });
                var aOptions = minute2.getDomRef().options;
                for (var i = 0; i < aOptions.length; i++) {
                    aOptions[i].disabled = true;
                }

                // Loop through the options and select them
                minute3.getDomRef().querySelectorAll("option[selected]").forEach(function (option) {
                    option.selected = true;
                });
                var aOptions = minute3.getDomRef().options;
                for (var i = 0; i < aOptions.length; i++) {
                    aOptions[i].disabled = true;
                }

                // Loop through the options and select them
                minute4.getDomRef().querySelectorAll("option[selected]").forEach(function (option) {
                    option.selected = true;
                });
                var aOptions = minute4.getDomRef().options;
                for (var i = 0; i < aOptions.length; i++) {
                    aOptions[i].disabled = true;
                }

                // Loop through the options and select them
                minute5.getDomRef().querySelectorAll("option[selected]").forEach(function (option) {
                    option.selected = true;
                });
                var aOptions = minute5.getDomRef().options;
                for (var i = 0; i < aOptions.length; i++) {
                    aOptions[i].disabled = true;
                }
            }
            if (oSelectedItem === 1) {
                // Loop through the options and unselect them
                minute1.getDomRef().querySelectorAll("option[selected]").forEach(function (option) {
                    option.selected = false;
                });
                var aOptions = minute1.getDomRef().options;
                for (var i = 0; i < aOptions.length; i++) {
                    aOptions[i].disabled = false;
                }

                // Loop through the options and unselect them
                minute2.getDomRef().querySelectorAll("option[selected]").forEach(function (option) {
                    option.selected = false;
                });
                var aOptions = minute2.getDomRef().options;
                for (var i = 0; i < aOptions.length; i++) {
                    aOptions[i].disabled = false;
                }

                // Loop through the options and unselect them
                minute3.getDomRef().querySelectorAll("option[selected]").forEach(function (option) {
                    option.selected = false;
                });
                var aOptions = minute3.getDomRef().options;
                for (var i = 0; i < aOptions.length; i++) {
                    aOptions[i].disabled = false;
                }
                // Loop through the options and unselect them
                minute4.getDomRef().querySelectorAll("option[selected]").forEach(function (option) {
                    option.selected = false;
                });
                var aOptions = minute4.getDomRef().options;
                for (var i = 0; i < aOptions.length; i++) {
                    aOptions[i].disabled = false;
                }
                // Loop through the options and unselect them
                minute5.getDomRef().querySelectorAll("option[selected]").forEach(function (option) {
                    option.selected = false;
                });
                var aOptions = minute5.getDomRef().options;
                for (var i = 0; i < aOptions.length; i++) {
                    aOptions[i].disabled = false;
                }
            }
        },

        /**
         * Handles the selection change event of the radio button related to years.
         * Controls the availability and selection of options in a dropdown based on the selected radio button option.
         *
         * @param {Object} oEvent - The event object containing information about the radio button selection change.
         * @function
         * @private
         */
        onRadioSelectYears: function (oEvent) {
            // Get a reference to the dropdown for years
            var select = this.getView().byId("yearsselect");

            // Get the index of the selected item in the radio button options
            // var oSelectedItem = oEvent.getParameters().selectedIndex;
            var oSelectedItem = this.getView().byId("radiobutton6").getSelectedIndex();

            // Check the selected index and perform actions accordingly
            if (oSelectedItem === 0) {
                // Loop through the options and select them
                select.getDomRef().querySelectorAll("option[selected]").forEach(function (option) {
                    option.selected = true;
                });
                var aOptions = select.getDomRef().options;
                for (var i = 0; i < aOptions.length; i++) {
                    aOptions[i].disabled = true;
                }
            }
            if (oSelectedItem === 1) {
                // Loop through the options and unselect them
                select.getDomRef().querySelectorAll("option[selected]").forEach(function (option) {
                    option.selected = false;
                });
                var aOptions = select.getDomRef().options;
                for (var i = 0; i < aOptions.length; i++) {
                    aOptions[i].disabled = false;
                }
            }
        },

        /**
         * Handles the selection change event of the radio button.
         * Controls the visibility of various UI elements based on the selected radio button option.
         *
         * @param {Object} oEvent - The event object containing information about the radio button selection change.
         * @function
         * @private
         */
        onRadioSelect: function (oEvent) {
            // Get the index of the selected item in the radio button options
            // var oSelectedItem = oEvent.getParameters().selectedIndex;
            var oSelectedItem = this.getView().byId("radiobutton").getSelectedIndex();
            // Get references to relevant UI elements
            var oDropdown = this.byId("table1");
            var oCronExp = this.byId("cronexp");
            let oSubmitVisible = this.globalModel.oUserPermissions.ADMIN_JOB_SCHEDULER_CREATE_STATUS;
            // Handle visibility based on the selected index
            if (oSelectedItem === 0) {
                // Option 1: Hide specific UI elements
                this.byId("page").setVisible(false);
                this.byId("footerbar").setVisible(false);
            } else {
                // Option 1: Show specific UI elements
                this.byId("page").setVisible(true);
                this.byId("footerbar").setVisible(true);
            }

            if (oSelectedItem === 1) {
                // Option 2: Show specific UI elements
                oDropdown.setVisible(true);
                // this.byId("everysubmit").setVisible(true);
                this.byId("everysubmit").setVisible(oSubmitVisible);
                this.byId("every").setVisible(true);
                this.byId("jobnameevery").setVisible(true);
                this.byId("idJobeveryTable").setVisible(true);
                // Populate oDropdown with relevant items
                // You can do this by binding or manually adding items
                if (this.oSelectedCronExp !== "Every") {
                    this.getView().byId("table1").setSelectedKey();
                }
            } else {
                // Hide the dropdown for other options
                oDropdown.setVisible(false);
                this.byId("everysubmit").setVisible(false);
                this.byId("every").setVisible(false);
                this.byId("jobnameevery").setVisible(false);
                this.byId("idJobeveryTable").setVisible(false);
                // Clear the dropdown's selection and items if necessary
            }

            if (oSelectedItem === 2) {
                // Option 3: Show specific UI elements
                oCronExp.setVisible(true);
                this.byId("cron").setVisible(true);
                // this.byId("cronsubmit").setVisible(true);
                this.byId("cronsubmit").setVisible(oSubmitVisible);
                this.byId("jobnamecron").setVisible(true);
                this.byId("idJobcronTable").setVisible(true);
                if (this.oSelectedCronExp !== "Cron") {
                    this.getView().byId("cronexp").setValue("");
                }
            } else {
                // Option 3: Hide specific UI elements
                oCronExp.setVisible(false);
                this.byId("cron").setVisible(false);
                this.byId("cronsubmit").setVisible(false);
                this.byId("jobnamecron").setVisible(false);
                this.byId("idJobcronTable").setVisible(false);
            }

            if (oSelectedItem === 3) {
                // Option 4: Show specific UI elements
                this.byId("minutes").setVisible(true);
                this.byId("hours").setVisible(true);
                this.byId("days").setVisible(true);
                this.byId("months").setVisible(true);
                this.byId("dow").setVisible(true);
                this.byId("years").setVisible(true);
                // this.byId("manuallysubmit").setVisible(true);
                this.byId("manuallysubmit").setVisible(oSubmitVisible);
                this.byId("idJobTable").setVisible(true);
                this.byId("jobname").setVisible(true);
                if (this.oSelectedCronExp === "Manually") {
                    this.setCronManually();
                } else {
                    this.resetHTMLSelectElements();
                }
            } else {
                // Option 4: Hide specific UI elements
                this.byId("minutes").setVisible(false);
                this.byId("hours").setVisible(false);
                this.byId("days").setVisible(false);
                this.byId("months").setVisible(false);
                this.byId("dow").setVisible(false);
                this.byId("years").setVisible(false);
                this.byId("manuallysubmit").setVisible(false);
                this.byId("idJobTable").setVisible(false);
                this.byId("jobname").setVisible(false);
            }
        },

        /**
         * Handles the submission of a manual for job scheduling.
         *
         * @function
         * @private
         */
        onManuallySubmit: function () {
            // Handling minute selection
            var minute1 = this.getView().byId("minute1");
            var minute2 = this.getView().byId("minute2");
            var minute3 = this.getView().byId("minute3");
            var minute4 = this.getView().byId("minute4");
            var minute5 = this.getView().byId("minute5");

            // Collect selected minute values
            var aSelectedOptions = minute1.getDomRef().options;
            var selectedMinutes1 = [];
            for (var i = 0; i < aSelectedOptions.length; i++) {
                if (aSelectedOptions[i].selected) {
                    selectedMinutes1.push(aSelectedOptions[i].value);
                }
            }

            var aSelectedOptions = minute2.getDomRef().options;
            var selectedMinutes2 = [];
            for (var i = 0; i < aSelectedOptions.length; i++) {
                if (aSelectedOptions[i].selected) {
                    selectedMinutes2.push(aSelectedOptions[i].value);
                }
            }

            var aSelectedOptions = minute3.getDomRef().options;
            var selectedMinutes3 = [];
            for (var i = 0; i < aSelectedOptions.length; i++) {
                if (aSelectedOptions[i].selected) {
                    selectedMinutes3.push(aSelectedOptions[i].value);
                }
            }

            var aSelectedOptions = minute4.getDomRef().options;
            var selectedMinutes4 = [];
            for (var i = 0; i < aSelectedOptions.length; i++) {
                if (aSelectedOptions[i].selected) {
                    selectedMinutes4.push(aSelectedOptions[i].value);
                }
            }

            var aSelectedOptions = minute5.getDomRef().options;
            var selectedMinutes5 = [];
            for (var i = 0; i < aSelectedOptions.length; i++) {
                if (aSelectedOptions[i].selected) {
                    selectedMinutes5.push(aSelectedOptions[i].value);
                }
            }

            // Handle the case when no minutes are selected
            if (selectedMinutes1.length === 0 && selectedMinutes2.length === 0 && selectedMinutes3.length === 0 && selectedMinutes4.length === 0 && selectedMinutes5.length === 0) {
                this.selectedMinutes = "*"
            }

            // Combine selected minutes into a single string
            var selectedMinutesAll = [
                selectedMinutes1,
                selectedMinutes2,
                selectedMinutes3,
                selectedMinutes4,
                selectedMinutes5,
            ]

            // Join the individual minute values into a single string

            selectedMinutesAll = selectedMinutesAll.filter(element => {
                return element.length > 0;
            });

            const selectedMinutes = (selectedMinutesAll.length > 0) ? selectedMinutesAll.join(",") : selectedMinutesAll[0];
            this.selectedMinutes = selectedMinutes;

            if (this.selectedMinutes == "0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59" || this.selectedMinutes == "") {
                this.selectedMinutes = "*";
            } else {
                this.selectedMinutes;
            }

            // Handling hour selection
            var hour1 = this.getView().byId("hour1");
            var hour2 = this.getView().byId("hour2");

            // Collect selected hour values
            var aSelectedOptions = hour1.getDomRef().options;
            var selectedHour1 = [];
            for (var i = 0; i < aSelectedOptions.length; i++) {
                if (aSelectedOptions[i].selected) {
                    selectedHour1.push(aSelectedOptions[i].value);
                }
            }
            var aSelectedOptions = hour2.getDomRef().options;
            var selectedHour2 = [];
            for (var i = 0; i < aSelectedOptions.length; i++) {
                if (aSelectedOptions[i].selected) {
                    selectedHour2.push(aSelectedOptions[i].value);
                }
            }

            if (selectedHour1.length === 0 && selectedHour2.length === 0) {
                this.selectedHours = "*"
            }
            if (selectedHour1.length === 0 || selectedHour2.length === 0) {
                const selectedHoursAll = [
                    selectedHour1,
                    selectedHour2
                ]

                // Join the individual minute values into a single string
                const selectedHours = selectedHoursAll.join("");
                this.selectedHours = selectedHours;
            } else {
                const selectedHoursAll = [
                    selectedHour1,
                    selectedHour2
                ]
                // Join the individual minute values into a single string
                const selectedHours = selectedHoursAll.join(",");
                this.selectedHours = selectedHours;
                if (this.selectedHours == "0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23") {
                    this.selectedHours = "*";
                } else {
                    this.selectedHours;
                }
            }

            // Handling day selection
            var days1 = this.getView().byId("days1");
            var days2 = this.getView().byId("days2");
            var days3 = this.getView().byId("days3");

            // Collect selected day values
            var aSelectedOptions = days1.getDomRef().options;
            var selectedDays1 = [];
            for (var i = 0; i < aSelectedOptions.length; i++) {
                if (aSelectedOptions[i].selected) {
                    selectedDays1.push(aSelectedOptions[i].value);
                }
            }

            var aSelectedOptions = days2.getDomRef().options;
            var selectedDays2 = [];
            for (var i = 0; i < aSelectedOptions.length; i++) {
                if (aSelectedOptions[i].selected) {
                    selectedDays2.push(aSelectedOptions[i].value);
                }
            }

            var aSelectedOptions = days3.getDomRef().options;
            var selectedDays3 = [];
            for (var i = 0; i < aSelectedOptions.length; i++) {
                if (aSelectedOptions[i].selected) {
                    selectedDays3.push(aSelectedOptions[i].value);
                }
            }

            // Handle the case when no days are selected
            if (selectedDays1.length === 0 && selectedDays2.length === 0 && selectedDays3.length === 0) {
                this.selectedDays = "*"
            }

            var selectedDaysAll = [
                selectedDays1,
                selectedDays2,
                selectedDays3
            ]
            // Join the individual minute values into a single string
            selectedDaysAll = selectedDaysAll.filter(element => {
                return element.length > 0;
            });

            const selectedDays = (selectedDaysAll.length > 0) ? selectedDaysAll.join(",") : selectedDaysAll[0];
            this.selectedDays = selectedDays;

            if (this.selectedDays == "1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31" || this.selectedDays == "") {
                this.selectedDays = "*";
            } else {
                this.selectedDays;
            }

            // Handling day of the month selection
            var months1 = this.getView().byId("months1");
            var aSelectedOptions = months1.getDomRef().options;
            var selectedMonths = [];
            for (var i = 0; i < aSelectedOptions.length; i++) {
                if (aSelectedOptions[i].selected) {
                    if (aSelectedOptions[i].value === "January") {
                        aSelectedOptions[i].value = "1";
                    } else if (aSelectedOptions[i].value === "February") {
                        aSelectedOptions[i].value = "2";
                    } else if (aSelectedOptions[i].value === "March") {
                        aSelectedOptions[i].value = "3";
                    } else if (aSelectedOptions[i].value === "April") {
                        aSelectedOptions[i].value = "4";
                    } else if (aSelectedOptions[i].value === "May") {
                        aSelectedOptions[i].value = "5";
                    } else if (aSelectedOptions[i].value === "June") {
                        aSelectedOptions[i].value = "6";
                    } else if (aSelectedOptions[i].value === "July") {
                        aSelectedOptions[i].value = "7";
                    } else if (aSelectedOptions[i].value === "August") {
                        aSelectedOptions[i].value = "8";
                    } else if (aSelectedOptions[i].value === "September") {
                        aSelectedOptions[i].value = "9";
                    } else if (aSelectedOptions[i].value === "October") {
                        aSelectedOptions[i].value = "10";
                    } else if (aSelectedOptions[i].value === "November") {
                        aSelectedOptions[i].value = "11";
                    } else if (aSelectedOptions[i].value === "December") {
                        aSelectedOptions[i].value = "12";
                    }
                    selectedMonths.push(aSelectedOptions[i].value);
                }
            }

            this.selectedMonths = selectedMonths.join(",");

            if (this.selectedMonths == "1,2,3,4,5,6,7,8,9,10,11,12" || this.selectedMonths == "") {
                this.selectedMonths = "*";
            } else {
                this.selectedMonths;
            }

            // Handling day of the week (DOW) selection
            var day1 = this.getView().byId("day1");

            // Collect selected DOW values
            var aSelectedOptions = day1.getDomRef().options;
            var selectedDOW = [];
            for (var i = 0; i < aSelectedOptions.length; i++) {
                if (aSelectedOptions[i].selected) {
                    if (aSelectedOptions[i].value === "Monday") {
                        aSelectedOptions[i].value = "mon";
                    } else if (aSelectedOptions[i].value === "Tuesday") {
                        aSelectedOptions[i].value = "tue";
                    } else if (aSelectedOptions[i].value === "Wednesday") {
                        aSelectedOptions[i].value = "wed";
                    } else if (aSelectedOptions[i].value === "Thursday") {
                        aSelectedOptions[i].value = "thu";
                    } else if (aSelectedOptions[i].value === "Friday") {
                        aSelectedOptions[i].value = "fri";
                    } else if (aSelectedOptions[i].value === "Saturday") {
                        aSelectedOptions[i].value = "sat";
                    } else if (aSelectedOptions[i].value === "Sunday") {
                        aSelectedOptions[i].value = "sun";
                    }
                    selectedDOW.push(aSelectedOptions[i].value);
                }
            }
            // Combine selected DOW into a single string
            this.selectedDOW = selectedDOW.join(",");

            if (this.selectedDOW == "sun,mon,tue,wed,thu,fri,sat" || this.selectedDOW == "") {
                this.selectedDOW = "*";
            } else {
                this.selectedDOW;
            }

            // Handling year selection
            var oYear = this.getView().byId("yearsselect");

            // Collect selected year values
            var aSelectedOptions = oYear.getDomRef().options;
            var selectedYear = [];
            for (var i = 0; i < aSelectedOptions.length; i++) {
                if (aSelectedOptions[i].selected) {
                    selectedYear.push(aSelectedOptions[i].value);
                }
            }
            // Combine selected years into a single string
            this.selectedYear = selectedYear.join(",");

            if (this.selectedYear == "2023,2024,2025,2026,2027,2028,2029,2030,2031,2032,2033,2034" || this.selectedYear == "") {
                this.selectedYear = "*";
            } else {
                this.selectedYear;
            }
            var that = this;

            // Get the i18n resource bundle
            var sTextTransactionReplication = that.oResourceBundle.getText("TransactionReplication");
            var sTextRevenueTransaction = that.oResourceBundle.getText("RevenueTransaction");
            var sTexttablenameInterval = that.oResourceBundle.getText("tablenameInterval");
            var sTextSCH_ACDOCA_REPLICATION = that.oResourceBundle.getText("SCH_ACDOCA_REPLICATION");
            var sTextSCH_ACCT_DOC_REPLICATION = that.oResourceBundle.getText("SCH_ACCT_DOC_REPLICATION");

            // Get selected values from the view
            let TableName = that.TableName;
            let selectedMinute = that.selectedMinutes;
            let selectedHours = that.selectedHours;
            let selectedDay = that.selectedDays;
            let selectedDOWs = that.selectedDOW;
            let selectedMonth = that.selectedMonths;
            let selectedYears = that.selectedYear;

            // Check if TableName is not empty
            if (!TableName == "") {
                // Show Busy Indicator during the AJAX request
                BusyIndicator.show(0);

                // Use setTimeout to simulate asynchronous behavior (for demonstration purposes)
                setTimeout(function () {
                    // Hide Busy Indicator after the delay
                    BusyIndicator.hide();

                    // Make an AJAX request to schedule the job
                    jQuery.ajax({
                        type: "GET",
                        headers: {
                            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                        },
                        contentType: "application/json",
                        url: that.URL + `/prajobscheduler?EXEC_TYPE=Manually&CREATED_BY=${that.globalModel.userinfoo}&SCH_NAME=` + TableName + "&MINUTE=" + selectedMinute + "&HOUR=" + selectedHours + "&DAY=" + selectedDay + "&DOW=" + selectedDOWs + "&MONTH=" + selectedMonth + "&YEAR=" + selectedYears + "&SECOND=0",
                        dataType: "json",
                        async: false,
                        success: function (data) {
                            // // Modify displayed names
                            // if (data.data[0].SCHEDULER_JOB_NAME === sTextSCH_ACDOCA_REPLICATION) {
                            //     data.data[0].SCHEDULER_JOB_NAME = sTextTransactionReplication
                            //     data.data[0].PROCEDURE_NAME = sTextTransactionReplication
                            // } if (data.data[1].SCHEDULER_JOB_NAME === sTextSCH_ACCT_DOC_REPLICATION) {
                            //     data.data[1].SCHEDULER_JOB_NAME = sTextRevenueTransaction
                            //     data.data[1].PROCEDURE_NAME = sTextRevenueTransaction
                            // }

                            // Modify procedure names based on conditions
                            data.data.forEach(element => {
                                if (element.SCHEDULER_JOB_NAME === "SCH_ACDOCA_DEV") {
                                    element.SCHEDULER_JOB_NAME = "Transaction Replication";
                                } else if (element.SCHEDULER_JOB_NAME === "SCH_ACCT_DOC_DEV") {
                                    element.SCHEDULER_JOB_NAME = "Revenue Replication";
                                } else if (element.SCHEDULER_JOB_NAME === "SCH_T8JQ_DEV") {
                                    element.SCHEDULER_JOB_NAME = "JV Owner Equity";
                                } else if (element.SCHEDULER_JOB_NAME === "SCH_T8JG_DEV") {
                                    element.SCHEDULER_JOB_NAME = "Investment Group";
                                } else if (element.SCHEDULER_JOB_NAME === "SCH_BUT000_DEV") {
                                    element.SCHEDULER_JOB_NAME = "BP General";
                                } else if (element.SCHEDULER_JOB_NAME === "SCH_MONTHLY_JOB") {
                                    element.SCHEDULER_JOB_NAME = "Monthly Process Monthly Job Scheduler";
                                    that.CRON = element.CRON;
                                    that.Interval = "Manual"
                                } else if (element.SCHEDULER_JOB_NAME === "SCH_QUARTERLY_JOB") {
                                    element.SCHEDULER_JOB_NAME = "Monthly Process Quarterly Job Scheduler";
                                    that.CRON = element.CRON;
                                    that.Interval = "Manual"
                                } else if (element.SCHEDULER_JOB_NAME === "SCH_T8JV_REPLICATION") {
                                    element.SCHEDULER_JOB_NAME = "Joint Venture";
                                } else if (element.SCHEDULER_JOB_NAME === "SCH_T8J9B_REPLICATION") {
                                    element.SCHEDULER_JOB_NAME = "Equity Description";
                                } else if (element.SCHEDULER_JOB_NAME === "SCH_CVI_CUST_LINK_REPLICATION") {
                                    element.SCHEDULER_JOB_NAME = "Assignment";
                                }
                            });

                            // Set the response data to models for binding
                            var oModelJob = new JSONModel(data);
                            that.getView().setModel(oModelJob, "oModelJob");

                            var oModelCronExpression = new JSONModel(data);
                            that.getView().setModel(oModelCronExpression, "oModelCronExpression");

    //                         if (TableName == "SCH_MONTHLY_JOB") {
    //                             let accountingmonth = that.byId("getaccounting").getValue();
    //         // Split the input by " - "
    // const dates = accountingmonth.split(' - ');

    // // Extract the month and year for both dates
    // const firstDate = dates[0].split('/');
    // const secondDate = dates[1].split('/');

    // // Convert the extracted values to the desired format
    // const firstDateFormatted = firstDate[1] + firstDate[0];
    // const secondDateFormatted = secondDate[1] + secondDate[0];

    // // Return the concatenated result
    // const output = firstDateFormatted + '-' + secondDateFormatted;

    // let inputdata = {
    //     "SCHEDULED_INTERVAL": "Manually",
    //     "CRON_VALUE": that.CRON,
    //     "SCHEDULED_GROUP_MONTH": output,
    //     "CREATED_BY": that.globalModel.userinfoo
    // }

    // $.ajax({
    //     url: that.URL + "/postmonproschedulerinput",
    //     method: "POST",
    //     headers: {
    //         auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
    //     },
    //     contentType: "application/json",
    //     data: JSON.stringify(inputdata),
    //     success: function (response) {
    //        that.onLoadMonthlyProcessJob();
    //        MessageBox.success("Monthly Process Job Scheduled successfully")
    //     },
    //     error: function (error) {
    //         MessageBox.error(error.responseText);
    //     }
    // });
    //                         }
                        },
                        error: function (e) {
                            console.log("error: " + e);
                        },
                    });
                });
            } else {
                // Show warning if TableName is empty
                MessageBox.warning(sTexttablenameInterval);
            }
        },

        /**
         * Handles the loading of automated replication data.
         * Performs an AJAX request to retrieve replication logs and formats the date fields.
         *
         * @function
         * @private
         */
        onLoadAutomatingReplication: function () {
            var that = this;

            // Get the i18n resource bundle
            var sTextTransactionReplication = that.oResourceBundle.getText("TransactionReplication");
            var sTextRevenueTransaction = that.oResourceBundle.getText("RevenueTransaction");
            // Show Busy Indicator during the AJAX request
            BusyIndicator.show(0);

            // Use setTimeout to simulate asynchronous behavior (for demonstration purposes)
            setTimeout(function () {
                // Hide Busy Indicator after the delay
                BusyIndicator.hide();

                // Make an AJAX request to get automated replication data
                $.ajax({
                    url: that.URL + "/acdocajoblogs",
                    type: 'GET',
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    dataType: "json",
                    async: false,
                    contentType: 'application/json',
                    success: function (data) {
                        // Format date fields and modify task names
                        data.data.forEach(element => {
                            if (element.START_TIME) {
                                var date = element.START_TIME.toString();
                                var dataArray = date.split('');
                                var format = dataArray[5] + '' + dataArray[6] + '-' + dataArray[8] + '' + dataArray[9] + '-' + dataArray[0] + '' + dataArray[1] + '' + dataArray[2] + '' + dataArray[3] + ' ' + dataArray[11] + '' + dataArray[12] + '' + dataArray[13] + '' + dataArray[14] + '' + dataArray[15] + '' + dataArray[16] + '' + dataArray[17] + '' + dataArray[18]
                                element.START_TIME_FORMAT = format.toString();
                            } else {
                                element.START_TIME_FORMAT = '';
                            }
                            if (element.END_TIME) {
                                var date = element.END_TIME.toString();
                                var dataArray = date.split('');
                                var format = dataArray[5] + '' + dataArray[6] + '-' + dataArray[8] + '' + dataArray[9] + '-' + dataArray[0] + '' + dataArray[1] + '' + dataArray[2] + '' + dataArray[3] + ' ' + dataArray[11] + '' + dataArray[12] + '' + dataArray[13] + '' + dataArray[14] + '' + dataArray[15] + '' + dataArray[16] + '' + dataArray[17] + '' + dataArray[18]
                                element.END_TIME_FORMAT = format.toString();
                            } else {
                                element.END_TIME_FORMAT = '';
                            }
                            if (element.TASK_NAME === "FG_ACCT_DOC_REPLICATION") {
                                element.TASK_NAME = sTextRevenueTransaction;
                            } else if (element.TASK_NAME === "FG_ACDOCA_REPLICATION") {
                                element.TASK_NAME = sTextTransactionReplication;
                            }
                        });

                        // Set the response data to a model for binding
                        var oModelAutomatingReplication = new JSONModel(data);
                        // oModelAutomatingReplication.setSizeLimit(data.data.length);
                        // oModelAutomatingReplication.setSizeLimit(500);
                        that.getView().setModel(oModelAutomatingReplication, "oModelAutomatingReplication");
                    },
                    error: function (e) {
                        console.log("error: " + e);
                    }
                });
            });
        },

        /**
         * Handles the loading of cron expressions data.
         * Performs an AJAX request to retrieve cron expressions and modifies procedure names.
         *
         * @function
         * @private
         */
        onLoadCronExpression: function () {
            var that = this;

            // Get the i18n resource bundle
            var sTextTransactionReplication = that.oResourceBundle.getText("TransactionReplication");
            var sTextRevenueTransaction = that.oResourceBundle.getText("RevenueTransaction");

            // Show Busy Indicator during the AJAX request
            BusyIndicator.show(0);

            // Use setTimeout to simulate asynchronous behavior (for demonstration purposes)
            setTimeout(function () {
                // Hide Busy Indicator after the delay
                BusyIndicator.hide();

                // Make an AJAX request to get cron expression data
                $.ajax({
                    url: that.URL + "/pracronexpression",
                    type: 'GET',
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    dataType: "json",
                    async: false,
                    contentType: 'application/json',
                    success: function (data) {
                        // Modify procedure names based on conditions
                        data.data.forEach(element => {
                            if (element.SCHEDULER_JOB_NAME === "SCH_ACDOCA_DEV") {
                                element.SCHEDULER_JOB_NAME = "Transaction Replication";
                            } else if (element.SCHEDULER_JOB_NAME === "SCH_ACCT_DOC_DEV") {
                                element.SCHEDULER_JOB_NAME = "Revenue Replication";
                            } else if (element.SCHEDULER_JOB_NAME === "SCH_T8JQ_DEV") {
                                element.SCHEDULER_JOB_NAME = "JV Owner Equity";
                            } else if (element.SCHEDULER_JOB_NAME === "SCH_T8JG_DEV") {
                                element.SCHEDULER_JOB_NAME = "Investment Group";
                            } else if (element.SCHEDULER_JOB_NAME === "SCH_BUT000_DEV") {
                                element.SCHEDULER_JOB_NAME = "BP General";
                            } else if (element.SCHEDULER_JOB_NAME === "SCH_MONTHLY_JOB") {
                                element.SCHEDULER_JOB_NAME = "Monthly Process Monthly Job Scheduler";
                                that.CRON = element.CRON;
                            } else if (element.SCHEDULER_JOB_NAME === "SCH_QUARTERLY_JOB") {
                                element.SCHEDULER_JOB_NAME = "Monthly Process Quarterly Job Scheduler";
                                that.CRON = element.CRON;
                            } else if (element.SCHEDULER_JOB_NAME === "SCH_T8JV_REPLICATION") {
                                element.SCHEDULER_JOB_NAME = "Joint Venture";
                            } else if (element.SCHEDULER_JOB_NAME === "SCH_T8J9B_REPLICATION") {
                                element.SCHEDULER_JOB_NAME = "Equity Description";
                            } else if (element.SCHEDULER_JOB_NAME === "SCH_CVI_CUST_LINK_REPLICATION") {
                                element.SCHEDULER_JOB_NAME = "Assignment";
                            }
                        });

                        // Set the response data to a model for binding
                        var oModelCronExpression = new JSONModel(data);
                        that.getView().setModel(oModelCronExpression, "oModelCronExpression");
                    },
                    error: function (e) {
                        console.log("error: " + e);
                    }
                });
            });
        },

        /**
         * Refreshes the automating replication data.
         * Calls the 'onLoadAutomatingReplication' function to reload the data.
         *
         * @function
         * @private
         */
        onRefresh: function () {
            // Call the function to reload automating replication data
            this.onLoadAutomatingReplication();
        },

        onSetSelectItemsForEdit: function () {
            this.getSelectedCron();
            // let sCronExp = "2023 3 3 tue 3 3 0";
            //     var selectedValues = [3]; // Replace with your selected values
            //     var days1 = this.getView().byId("days1");
            //         var days2 = this.getView().byId("days2");
            //         var days3 = this.getView().byId("days3");

            //     days1.getDomRef().querySelectorAll("option[selected]").forEach(function (option) {
            //         option.selected = false;
            //     });
            //     var aOptions = days1.getDomRef().options;
            //     for (var i = 0; i < aOptions.length; i++) {
            //         aOptions[i].disabled = false;
            //         var option = aOptions[i];
            //         if (selectedValues.includes(parseInt(option.value))) {
            //             option.selected = true;
            //             option.disabled = true;
            //             option.classList.add("setBlueSelectCronJobCss");
            //         } else {
            //             option.selected = false;
            //             option.disabled = false;
            //             option.classList.remove("setBlueSelectCronJobCss");
            //         }
            //     }


            //     // Loop through the options and unselect them
            //     days2.getDomRef().querySelectorAll("option[selected]").forEach(function (option) {
            //         option.selected = false;
            //     });
            //     var aOptions = days2.getDomRef().options;
            //     for (var i = 0; i < aOptions.length; i++) {
            //         aOptions[i].disabled = false;
            //         var option = aOptions[i];
            //         if (selectedValues.includes(parseInt(option.value))) {
            //             option.selected = true;
            //             option.disabled = true;
            //             option.classList.add("setBlueSelectCronJobCss");
            //         } else {
            //             option.selected = false;
            //             option.disabled = false;
            //             option.classList.remove("setBlueSelectCronJobCss");
            //         }
            //     }

            //     // Loop through the options and unselect them
            //     days3.getDomRef().querySelectorAll("option[selected]").forEach(function (option) {
            //         option.selected = false;
            //     });
            //     var aOptions = days3.getDomRef().options;
            //     for (var i = 0; i < aOptions.length; i++) {
            //         aOptions[i].disabled = false;
            //         var option = aOptions[i];
            //         if (selectedValues.includes(parseInt(option.value))) {
            //             option.selected = true;
            //             option.disabled = true;
            //             // option.addStyleClass("setBlueSelectCronJobCss")
            //             option.classList.add("setBlueSelectCronJobCss");
            //         } else {
            //             option.selected = false;
            //             option.disabled = false;
            //             // option.removeStyleClass();
            //             option.classList.remove("setBlueSelectCronJobCss");
            //         }
            //     }

        },
        getSelectedCron: function () {
            var that = this;
            let sNoJob = that.oResourceBundle.getText("noJobScheduled");
            // console.log("this.TableName", this.TableName);
            if (this.TableName !== "OPS" && this.TableName !== "NOPS" && this.TableName !== "SCH_MONTHLY_JOB") {
                BusyIndicator.show();

                $.ajax({
                    url: that.URL + "/pracronexpression_re?JOB_NAME='" + this.TableName + "'",
                    type: 'GET',
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    dataType: "json",
                    async: false,
                    contentType: 'application/json',
                    success: function (data) {
                        // Modify procedure names based on conditions
                        BusyIndicator.hide();
                        if (data.data.length > 0) {
                            let aData = data.data[0];
                            var oModelCronExpression = new JSONModel(data.data);
                            that.getView().setModel(oModelCronExpression, "oModelEditCronExpression");
                            that.oSelectedCronExp = aData.EXECUTION_TYPE;

                            if (aData.EXECUTION_TYPE === "Every") {
                                that.getView().byId("radiobutton").setSelectedIndex(1);
                                that.onRadioSelect();
                                that.setComboboxFromCron(aData);
                            } else if (aData.EXECUTION_TYPE === "Cron") {
                                that.getView().byId("radiobutton").setSelectedIndex(2);
                                that.onRadioSelect();
                                that.setCronExpressionValue(aData);
                            } else if (aData.EXECUTION_TYPE === "Manually") {
                                that.getView().byId("radiobutton").setSelectedIndex(3);
                                that.onRadioSelect();
                                // that.setCronManually(aData);
                            }
                            // Set the response data to a model for binding
                        } else {
                            MessageBox.error(sNoJob)
                        }

                    },
                    error: function (e) {
                        BusyIndicator.hide();
                        MessageBox.error(e.responseText);
                    }
                });
            }
        },
        setComboboxFromCron: function (aData) {
            var combobox = this.getView().byId("table1");

            var cronParts = aData.CRON_TYPE.split(' ');

            var secondPart = cronParts[6];
            var minutePart = cronParts[5];
            var hourPart = cronParts[4];
            var dayOfWeekPart = cronParts[3];
            var dayPart = cronParts[2];
            var monthPart = cronParts[1];
            var yearPart = cronParts[0];

            var comboboxValue;

            if (minutePart === "*/1" && hourPart === "*" && dayPart === "*" && monthPart === "*" && dayOfWeekPart === "*" && yearPart === "*" && secondPart === "0") {
                comboboxValue = "1 Minute";
            } else if (minutePart === "*/5" && hourPart === "*" && dayPart === "*" && monthPart === "*" && dayOfWeekPart === "*" && yearPart === "*" && secondPart === "0") {
                comboboxValue = "5 Minutes";
            } else if (minutePart === "*/10" && hourPart === "*" && dayPart === "*" && monthPart === "*" && dayOfWeekPart === "*" && yearPart === "*" && secondPart === "0") {
                comboboxValue = "10 Minutes";
            } else if (minutePart === "*/15" && hourPart === "*" && dayPart === "*" && monthPart === "*" && dayOfWeekPart === "*" && yearPart === "*" && secondPart === "0") {
                comboboxValue = "15 Minutes";
            } else if (minutePart === "*/30" && hourPart === "*" && dayPart === "*" && monthPart === "*" && dayOfWeekPart === "*" && yearPart === "*" && secondPart === "0") {
                comboboxValue = "30 Minutes";
            } else if (minutePart === "0" && hourPart === "*/1" && dayPart === "*" && monthPart === "*" && dayOfWeekPart === "*" && yearPart === "*" && secondPart === "0") {
                comboboxValue = "1 Hour";
            } else if (minutePart === "0" && hourPart === "*/3" && dayPart === "*" && monthPart === "*" && dayOfWeekPart === "*" && yearPart === "*" && secondPart === "0") {
                comboboxValue = "3 Hours";
            } else if (minutePart === "0" && hourPart === "*/6" && dayPart === "*" && monthPart === "*" && dayOfWeekPart === "*" && yearPart === "*" && secondPart === "0") {
                comboboxValue = "6 Hours";
            } else if (minutePart === "0" && hourPart === "*/12" && dayPart === "*" && monthPart === "*" && dayOfWeekPart === "*" && yearPart === "*" && secondPart === "0") {
                comboboxValue = "12 Hours";
            } else if (minutePart === "0" && hourPart === "*/23" && dayPart === "*" && monthPart === "*" && yearPart === "*" && secondPart === "0") {
                comboboxValue = "1 Day";
            } else if (minutePart === "0" && hourPart === "0" && dayPart === "*/1" && monthPart === "*" && dayOfWeekPart === "sun" && yearPart === "*" && secondPart === "0") {
                comboboxValue = "1 Week";
            } else {
                comboboxValue = ""; // Default or error value
            }
            combobox.setSelectedKey(comboboxValue);

        },
        setCronExpressionValue: function (aData) {
            let sCronExp = aData.CRON_TYPE;
            sCronExp = sCronExp.replace(/ /g, '-');
            let lastIndex = sCronExp.lastIndexOf('-');
            let trimmedExpression = sCronExp.slice(0, lastIndex);
            this.getView().byId("cronexp").setValue(trimmedExpression);
        },
        setCronManually: function (aData) {
            var aData = this.getView().getModel("oModelEditCronExpression").getData()[0];
            var cronParts = aData.CRON_TYPE.split(' ');

            setTimeout(function () {
                this.onHtmlSelCronExpression(cronParts);
            }.bind(this), 1000);

        },
        onHtmlSelCronExpression: function (cronParts) {
            var secondPart = cronParts[6];
            var minute = cronParts[5];
            var hour = cronParts[4];
            var dayOfWeek = cronParts[3];
            var dayOfMonth = cronParts[2];
            var month = cronParts[1];
            var year = cronParts[0];
            var that = this;
            function setOption(selectId, values) {
                var selectElement = that.getView().byId(selectId);
                if (selectElement) {
                    let sOptions = selectElement.getDomRef().options;
                    values.split(',').forEach(value => {
                        for (var i = 0; i < sOptions.length; i++) {
                            if (sOptions[i].value === value) {
                                // selectElement.selectedIndex = i;
                                //   sOptions[i].disabled=true;
                                sOptions[i].selected = true;

                                break;
                            }
                        }
                    });
                }
            }

            // Set selected options for minutes
            if (minute === "*") {
                this.getView().byId("radiobutton1").setSelectedIndex(0);
                this.onRadioSelectMinute();
            } else {
                this.getView().byId("radiobutton1").setSelectedIndex(1);
                this.onRadioSelectMinute();
                setOption('minute1', minute);
                setOption('minute2', minute);
                setOption('minute3', minute);
                setOption('minute4', minute);
                setOption('minute5', minute);
            }

            // Set selected options for hours
            if (hour === "*") {
                this.getView().byId("radiobutton2").setSelectedIndex(0);
                this.onRadioSelectHours();
            } else {
                this.getView().byId("radiobutton2").setSelectedIndex(1);
                this.onRadioSelectHours();

                setOption('hour1', hour);
                setOption('hour2', hour);
            }
            // Set selected options for days of month
            if (dayOfMonth === "*") {
                this.getView().byId("radiobutton3").setSelectedIndex(0);
                this.onRadioSelectDays();
            } else {
                this.getView().byId("radiobutton3").setSelectedIndex(1);
                this.onRadioSelectDays();

                setOption('days1', dayOfMonth);
                setOption('days2', dayOfMonth);
                setOption('days3', dayOfMonth);
            }
            if (month === "*") {
                this.getView().byId("radiobutton4").setSelectedIndex(0);
                this.onRadioSelectMonths();
            } else {
                this.getView().byId("radiobutton4").setSelectedIndex(1);
                this.onRadioSelectMonths();

                // Set selected options for months
                var monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
                var monthIndexes = month.split(',').map(m => parseInt(m) - 1);
                monthIndexes.forEach(monthIndex => {
                    if (monthIndex >= 0 && monthIndex < 12) {
                        setOption('months1', monthNames[monthIndex]);
                    }
                });
            }

            if (dayOfWeek === "*") {
                this.getView().byId("radiobutton5").setSelectedIndex(0);
                this.onRadioSelectDOW();
            } else {
                this.getView().byId("radiobutton5").setSelectedIndex(1);
                this.onRadioSelectDOW();

                var dayOfWeekNames = {
                    'sun': 'Sunday',
                    'mon': 'Monday',
                    'tue': 'Tuesday',
                    'wed': 'Wednesday',
                    'thu': 'Thursday',
                    'fri': 'Friday',
                    'sat': 'Saturday'
                };
                dayOfWeek.split(',').forEach(dow => {
                    var dayOfWeekFullName = dayOfWeekNames[dow.toLowerCase()] || dayOfWeekNames[dow];
                    if (dayOfWeekFullName) {
                        setOption('day1', dayOfWeekFullName);
                    }
                });
            }
            // Set selected options for years
            if (year === "*") {
                this.getView().byId("radiobutton6").setSelectedIndex(0);
                this.onRadioSelectYears();
            } else {
                this.getView().byId("radiobutton6").setSelectedIndex(1);
                this.onRadioSelectYears();

                setOption('yearsselect', year);
            }



        },
        resetHTMLSelectElements: function () {
            this.getView().byId("radiobutton1").setSelectedIndex(0);
            this.getView().byId("radiobutton2").setSelectedIndex(0);

            this.getView().byId("radiobutton3").setSelectedIndex(0);

            this.getView().byId("radiobutton4").setSelectedIndex(0);
            this.getView().byId("radiobutton5").setSelectedIndex(0);

            this.getView().byId("radiobutton6").setSelectedIndex(0);
            this.onRadioSelectMinute();
            this.onRadioSelectHours();
            this.onRadioSelectDays();
            this.onRadioSelectMonths();
            this.onRadioSelectDOW();
            this.onRadioSelectYears();
            document.getElementById('minute1').selectedIndex = 0;
            document.getElementById('minute2').selectedIndex = -1; // Set to default state, adjust if necessary
            document.getElementById('minute3').selectedIndex = -1;
            document.getElementById('minute4').selectedIndex = -1;
            document.getElementById('minute5').selectedIndex = -1;

            // Reset hours
            document.getElementById('hour1').selectedIndex = 0;
            document.getElementById('hour2').selectedIndex = -1;

            // Reset days of month
            document.getElementById('days1').selectedIndex = -1;
            document.getElementById('days2').selectedIndex = -1;
            document.getElementById('days3').selectedIndex = -1;

            // Reset months
            document.getElementById('months1').selectedIndex = 0;

            // Reset days of week
            document.getElementById('day1').selectedIndex = 0;

            // Reset years
            document.getElementById('yearsselect').selectedIndex = 0;

        },
        postStatementGenerationCron: function () {
           
            var sSubject = this.byId("subject").getValue();
            // var oRichTextEditor = this.byId("myRTE");
            // var sMailBodyHtml = oRichTextEditor.getValue();
            var Mailbodytext=this.oQuill.root.innerText
            var mailbodyop=this.oQuill.root.innerHTML
            var oRadioGroup = this.byId("radioButtonGroupId");
            var sScheduleDuration = oRadioGroup.getSelectedButton().getText();

            // var oDateRange = this.byId("idAccounting");
            // var sDateRange = oDateRange.getValue(); 

            // Validation
            if (!sScheduleDuration) {
                MessageBox.error("Please select a Schedule Duration.");
                return;
            }
            
            if (!sSubject) {
                MessageBox.error("Subject cannot be empty.");
                return;
            }
            if (Mailbodytext==="\n") {
                MessageBox.error("Mail Body cannot be empty.");
                return;
            }

            var that = this;

            // Construct the payload
            var payload = {
                "SUBJECT":sSubject,
"MAIL_BODY":mailbodyop
            }

            var oRadioGroup = this.byId("radioButtonGroupId");
            var sScheduleDuration = oRadioGroup.getSelectedButton().getText();
            var CRONpayload = {
                "DURATION": sScheduleDuration,
            };

            var that = this;
            $.ajax({
                url: that.URL + "/updatecronJob",
                method: "PUT",
                headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                },
                contentType: "application/json",
                data: JSON.stringify(CRONpayload),
                success: function (response) {
                    // MessageBox.success("Schedule Duration Updated Successfully");
                    $.ajax({
                        url: that.URL + "/putStatementGenerationMailBody",
                        method: "PUT",
                        headers: {
                            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                        },
                        contentType: "application/json",
                        data: JSON.stringify(payload),
                        success: function (response) {
                            
                            that.getOperatedStatementTrigger();
                            // Make an AJAX request to get cron expression data
                             // Show busy indicator during the asynchronous operation
                BusyIndicator.show(0);
                setTimeout(function () {
                    // Hide busy indicator after a delay
                    BusyIndicator.hide();
                    // Make AJAX request to update job scheduler
                        $.ajax({
                            url: "https://poc-mc10-org-poc-mc-space10-payout-cron-srv.cfapps.us10-001.hana.ondemand.com/getStatementNew",
                            type: 'GET',
                            headers: {
                                auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                            },
                            dataType: "json",
                            async: false,
                            contentType: 'application/json',
                            success: function (data) {
                                // console.log("Data", data);
                                MessageBox.success("Operated Payout Statement Scheduled  Successfully");
                            },
                            error: function (e) {
                                // console.log("error: " + e);
                                MessageBox.error(e.responseText)
                            }
                        });
                    });
                            // oTable.removeSelections(); // Reset table selections
                            // that.byId("subject").setValue(""); // Clear TextArea
                            // oRichTextEditor.setValue(""); // Clear RichTextEditor
                            // // oRadioGroup.setSelectedIndex(-1); // Deselect RadioButtonGroup
                            // oDateRange.setValue(""); // Clear DateRangeSelection
                        }.bind(that),
                        error: function (error) {
                            MessageBox.error(error.responseText);
                        }
                    });
                }.bind(that),
                error: function (error) {
                    MessageBox.error(error.responseText);
                }
            });
                    
        },
        // Utility function to sanitize HTML
        sanitizeHTML: function (html) {
            var tempDiv = document.createElement("div");
            tempDiv.innerHTML = html;
            return tempDiv.textContent || tempDiv.innerText || "";
        },
        cancelStatement: function () {
            var oTable = this.byId("partnerIDStatement");
            var oRichTextEditor = this.byId("myRTE");
            var sMailBodyHtml = oRichTextEditor.getValue();
            oTable.removeSelections(); // Reset table selections
            this.byId("subject").setValue(""); // Clear TextArea
            oRichTextEditor.setValue(""); // Clear RichTextEditor
            // this.byId("idAccounting").setValue("");
            // oRadioGroup.setSelectedIndex(-1); // Deselect RadioButtonGroup

        },
        // onRadioSelectFrequncySelection: function () {

        //     var oRadioGroup = this.byId("radioButtonGroupId");
        //     var sScheduleDuration = oRadioGroup.getSelectedButton().getText();
        //     var payload = {
        //         "DURATION": sScheduleDuration,
        //     };

        //     var that = this;
        //     $.ajax({
        //         url: that.URL + "/updatecronJob",
        //         method: "PUT",
        //         headers: {
        //             auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
        //         },
        //         contentType: "application/json",
        //         data: JSON.stringify(payload),
        //         success: function (response) {
        //             // MessageBox.success("Schedule Duration Updated Successfully");
        //         }.bind(that),
        //         error: function (error) {
        //             MessageBox.error(error);
        //         }
        //     });
        // },
        onRadioSelectFrequncySelectionNOP: function () {

            var oRadioGroup = this.byId("radioButtonGroupIdNOPS");
            var sScheduleDuration = oRadioGroup.getSelectedButton().getText();
            var payload = {
                "DURATION": sScheduleDuration,
            };
            var that = this;
            $.ajax({
                url: that.URL + "/putNonOpStatementTriggerCron",
                method: "PUT",
                headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                },
                contentType: "application/json",
                data: JSON.stringify(payload),
                success: function (response) {
                    // MessageBox.success("Schedule Duration Updated Successfully");
                }.bind(that),
                error: function (error) {
                    MessageBox.error(error);
                }
            });
        },

        updateNonOpStatementTrigger: function () {
            var sSubject = this.byId("subjectNOPS").getValue();
            // var oRichTextEditor = this.byId("myRTENOPS");
            // var sMailBodyHtml = oRichTextEditor.getValue();
            var mailbodynonop= this.oQuillNOPS.root.innerHTML
            var payload = {
                "SUBJECT": sSubject,
                "MAIL_BODY": mailbodynonop,
            };
            // console.log("payload", payload);
            var that = this;
            // Make the AJAX POST request
            $.ajax({
                url: that.URL + "/putNonOpStatementTrigger?NON_OPERATED_STATEMENT_TRIGGER_ID=3",
                method: "PUT",
                headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                },
                contentType: "application/json",
                data: JSON.stringify(payload),
                success: function (response) {
                    MessageBox.success(response.response);
                    that.postNonOpStatementTrigger(sSubject,mailbodynonop);

                }.bind(that),
                error: function (error) {
                    MessageBox.error(error.responseText);
                }
            });
        },
        postNonOpStatementTrigger: function (sSubject,mailbodynonop) {
            var oRadioGroup = this.byId("radioButtonGroupIdNOPS");
            var sScheduleDuration = oRadioGroup.getSelectedButton().getText();
            var payload = [{
                "SUBJECT": sSubject,
                "MAIL_BODY": mailbodynonop,
                "DURATION": sScheduleDuration,
                "MODIFIED_BY": this.globalModel.userinfoo,
            }]
            var that = this;
            $.ajax({
                url: that.URL + "/postNonOpStatementTrigger",
                method: "POST",
                headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                },
                contentType: "application/json",
                data: JSON.stringify(payload),
                success: function (response) {
                    that.getNonOpStatementTrigger();
                }.bind(that),
                error: function (error) {
                    MessageBox.error(error);
                }
            });
        },

        onLoadMonthlyProcessJob: function () {
            var that = this;

            // Show Busy Indicator during the AJAX request
            BusyIndicator.show(0);

            // Use setTimeout to simulate asynchronous behavior (for demonstration purposes)
            setTimeout(function () {
                // Hide Busy Indicator after the delay
                BusyIndicator.hide();

                // Make an AJAX request to get cron expression data
                $.ajax({
                    url: that.URL + `/getmonproschedulerinput/${that.CurrentPage}`,
                    type: 'GET',
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    dataType: "json",
                    async: false,
                    contentType: 'application/json',
                    success: function (data) {
                        data.data.map(element=>{
                            if (element.PROCESSING_MONTH) {
                                var date = element.PROCESSING_MONTH.toString();
                                    var dataArray = date.split('-');
                                    var format = dataArray[0] + "/" + dataArray[1]
                                    element.PROCESSING_MONTH = format.toString()
                            }
                        })

                        // Set the response data to a model for binding
                        var oModelGetmonthlyprocessscheduler = new JSONModel(data);
                        that.getView().setModel(oModelGetmonthlyprocessscheduler, "oModelGetmonthlyprocessscheduler");

                        if (data.data.length != 0) {
                            that.Interval = data.data[0].SCHEDULED_INTERVAL
                            var startRecord = that.CurrentPage + 1;
                            //    var endRecord = that.CurrentPage + 100;
                               var count = that.byId("monthlyprocessTable").getBinding("items").getLength();
                               var endRecord = that.CurrentPage + count;
                            //   that.getModel("oView").setProperty("/currentRange", "Showing: " + startRecord + " to " + endRecord);
                              that.getView().setModel(new JSONModel({
                                currentRange: "Showing: " + startRecord + " to " + endRecord
                            }), "oView");
                        }
                        if (data.data.length < 100) {
                            that.getView().byId("idBtnNextFetch").setEnabled(false);
                          } else {
                            that.getView().byId("idBtnNextFetch").setEnabled(true);
                          }
                        
                    
                    },
                    error: function (e) {
                        console.log("error: " + e);
                    }
                });
            });
        },

        onRadioIntervalSelect: function(oEvent){
            let that = this;
            var oSelectedItem = this.getView().byId("intervalradio").getSelectedIndex();
            let every = that.onEvery
            if (oSelectedItem == 0) {
                that.monthlyinterval = "None"
            } else if (oSelectedItem == 1){
                that.monthlyinterval = "MONTHLY"
            } else if (oSelectedItem == 2){
                that.monthlyinterval = "QUARTERLY"
            }
        },

        onPressDeleteSchedule: function(){
            var that = this;
// Show Busy Indicator during the AJAX request
            BusyIndicator.show(0);

            // Use setTimeout to simulate asynchronous behavior (for demonstration purposes)
            setTimeout(function () {
                // Hide Busy Indicator after the delay
                BusyIndicator.hide();

                // Make an AJAX request to get cron expression data
                $.ajax({
                    url: that.URL + "/deletemonproschedues",
                    type: 'GET',
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    dataType: "json",
                    async: false,
                    contentType: 'application/json',
                    success: function (data) {
                        MessageBox.success("Data deleted successfully")
                        // Set the response data to a model for binding
                        let output = [];
                        var oModelGetmonthlyprocessscheduler = new JSONModel(output);
                        that.getView().setModel(oModelGetmonthlyprocessscheduler, "oModelGetmonthlyprocessscheduler");
                    },
                    error: function (e) {
                        console.log("error: " + e);
                    }
                });
            });
        },
        
        onNextPage: function () {
            this.CurrentPage += this.PageSize;
            this.fetchData();
            this.getView().byId("idBtnBackFetch").setEnabled(true);
          },
    
          onBackPage: function () {
            if (this.CurrentPage >= this.PageSize) {
              this.CurrentPage -= this.PageSize;
              this.fetchData();
            }
            if (this.CurrentPage < this.PageSize) {
              this.getView().byId("idBtnBackFetch").setEnabled(false);
            }
          },
          
    
          fetchData: function () {
            var that = this;
            var sTextShowing = that.oResourceBundle.getText("Showing");
            BusyIndicator.show(0);
            jQuery.ajax({
              type: "GET",
              headers: {
                auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
              },
              contentType: "application/json",
              url:
                that.URL + `/getmonproschedulerinput/${that.CurrentPage}`,
              dataType: "json",
              async: false,
              success: function (data) {
                BusyIndicator.hide();
                data.data.map(element=>{
                    if (element.PROCESSING_MONTH) {
                        var date = element.PROCESSING_MONTH.toString();
                            var dataArray = date.split('-');
                            var format = dataArray[0] + "/" + dataArray[1]
                            element.PROCESSING_MONTH = format.toString()
                    }
                })
                if (data.data.length != 0) {
                    that.Interval = data.data[0].SCHEDULED_INTERVAL
                }
                if (data.data.length < 100) {
                    that.getView().byId("idBtnNextFetch").setEnabled(false);
                  } else {
                    that.getView().byId("idBtnNextFetch").setEnabled(true);
                  }
                // Set the response data to a model for binding
                var oModelGetmonthlyprocessscheduler = new JSONModel(data);
                that.getView().setModel(oModelGetmonthlyprocessscheduler, "oModelGetmonthlyprocessscheduler");

                var startRecord = that.CurrentPage + 1;
            //    var endRecord = that.CurrentPage + 100;
            var count = that.byId("monthlyprocessTable").getBinding("items").getLength();
            var endRecord = that.CurrentPage + count;
              that.getView().getModel("oView").setProperty("/currentRange", "Showing: " + startRecord + " to " + endRecord);
            
            },
              error: function (e) {
                BusyIndicator.hide();
                console.log("error: " + e);
              },
            });
          },

          onGetStatmentLogs: function (oEvent) {
            // Get equity group ID from the selected row in the table.
            var processid = oEvent.getSource().getBindingContext("oModelGetOperatedStatementTrigger").getObject().PROCESS_ID;
            let headerid = oEvent.getSource().getBindingContext("oModelGetOperatedStatementTrigger").getObject().HEADER_ID;
            // Get view and reference to the current execution context.
            var oView = this.getView();
            var that = this;

            // Make an AJAX request to get partner details for the selected equity group.
            $.ajax({
                url: that.URL + `/getStatementLogsItem?PROCESS_ID=${processid}&HEADER_ID=${headerid}`,
                type: 'GET',
                headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                },
                dataType: "json",
                success: function (data) {

                    // Create a model for the equity group list and set it to the view.
                    var oModelProcessDetail = new JSONModel(data);
                    oModelProcessDetail.setSizeLimit(500);
                    that.getView().setModel(oModelProcessDetail, "oModelProcessDetail");
                },
                error: function (e) {
                }
            });

            // Check if the fragment for the equity group view is not loaded.
            if (!that.pErrorLogPopover) {
                that.pErrorLogPopover = Fragment.load({
                    // Load the fragment asynchronously.
                    id: oView.getId(),
                    name: "payoutdev.view.process_detail",
                    controller: that
                }).then(function (oDialog) {
                    // Add the fragment as a dependent and return the dialog.
                    oView.addDependent(oDialog);
                    return oDialog;
                });
            }

            // Open the equity group view dialog.
            that.pErrorLogPopover.then(function (oDialog) {
                oDialog.open();
            });
        },

        onStatmentCancel: function(){
            // Destroy the view summary fragment
    this.byId("processdetail").destroy();
    this.pErrorLogPopover = undefined;
        }
    });
});