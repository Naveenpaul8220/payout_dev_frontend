sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/BusyIndicator",
    "sap/m/MessageBox",
    "sap/ui/core/IntervalTrigger",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "payoutdev/model/formatter",
    "sap/ui/core/Fragment",
    "sap/m/PDFViewer",
  ],
  function (
    Controller,
    JSONModel,
    BusyIndicator,
    MessageBox,
    IntervalTrigger,
    Filter,
    FilterOperator,
    formatter,
    Fragment,
    PDFViewer
  ) {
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
        this._pdfViewer = new PDFViewer({
          isTrustedSource: true,
        });
        this.getView().addDependent(this._pdfViewer);
        // Get the current date
        this.CurrentPage = 0;
        this.PageSize = 100; // Assuming each page contains 100 records
        this.getView().setModel(
          new JSONModel({ currentRange: "Showing 0" }),
          "oView"
        );
        this.getView().setModel(
          new JSONModel({ currentRangeOP: "Showing 0" }),
          "oView"
        );
        // Get the i18n resource bundle and global model from the owner component
        that.oResourceBundle = that
          .getOwnerComponent()
          .getModel("i18n")
          .getResourceBundle();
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

        // Retrieve the Owner Component and Router
        that.oOwnerComponent = that.getOwnerComponent();
        that.oRouter = sap.ui.core.UIComponent.getRouterFor(that).getRoute(
          "RouteDynamicJobScheduler"
        );

        // Attach a matched event handler to the router
        that.oRouter.attachMatched(that.onRouteMatched, that);
      },

      onRouteMatched: function () {
        let TableName = this.TableName;
        let that = this;
        if (TableName) {
          if (TableName === "OPS") {
            that._createQUILJSContainer();
            that.getOperatedStatementTrigger();
          } else if (TableName === "NOPS") {
            that._createQuillJSContainerNOPS();
            that.getNonOpStatementTrigger();
          }
        }
      },

      getPartnerIDStatement: function () {
        var that = this;
        $.ajax({
          url: that.URL + "/getPartnerIDStatement",
          type: "GET",
          headers: {
            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
          },
          dataType: "json",
          async: true,
          contentType: "application/json",
          success: function (data) {
            var oModelGetPartnerIDStatement = new JSONModel(data);
            that
              .getView()
              .setModel(
                oModelGetPartnerIDStatement,
                "oModelGetPartnerIDStatement"
              );
          },
          error: function (e) {
            console.log("error: " + e);
          },
        });
      },

      onRefreshPostStatement: function () {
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
            type: "GET",
            headers: {
              auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
            },
            dataType: "json",
            async: false,
            contentType: "application/json",
            success: function (response) {
              response.data.sort(
                (a, b) => new Date(b.SI_NO) - new Date(a.SI_NO)
              );
              // Get the first element (latest by CREATED_AT)
              var firstElement = response.data[0];

              // Bind firstElement properties to UI5 controls
              that
                .getView()
                .byId("radioButtonGroupId")
                .setSelectedIndex(
                  ["30", "60", "90", "120"].indexOf(
                    firstElement.SCHEDULE_DURATION
                  )
                );

              that.getView().byId("subject").setValue(firstElement.SUBJECT);
              if (that.oQuill && firstElement.MAIL_BODY) {
                that.oQuill.root.innerHTML = firstElement.MAIL_BODY;
              }

              $.ajax({
                url: that.URL + `/getStatementLogs?PAGE=${that.CurrentPage}`,
                type: "GET",
                headers: {
                  auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                },
                dataType: "json",
                async: false,
                contentType: "application/json",
                success: function (response) {
                  if (response.data.length < 100) {
                    that.getView().byId("idBtnNextFetchOP").setEnabled(false);
                  } else {
                    that.getView().byId("idBtnNextFetchOP").setEnabled(true);
                  }

                  var startRecord = that.CurrentPage + 1;
                  var endRecord = that.CurrentPage + response.data.length;
                  that
                    .getView()
                    .getModel("oView")
                    .setProperty(
                      "/currentRangeOP",
                      "Showing " + startRecord + " to " + endRecord
                    );

                  // Loop through each group and its payouts
                  response.data.forEach((group) => {
                    group.showPDF = false;
                    group.IETM.forEach((payout) => {
                      // Set checkbox visibility for the main payout level
                      payout.showPDF = true;
                    });
                  });
                  // Set the sorted data to the model
                  var oModelGetOperatedStatementTrigger = new JSONModel(
                    response
                  );
                  oModelGetOperatedStatementTrigger.setSizeLimit(500);
                  that
                    .getView()
                    .setModel(
                      oModelGetOperatedStatementTrigger,
                      "oModelGetOperatedStatementTrigger"
                    );
                },
                error: function (e) {
                  console.log("error: " + e);
                },
              });
            },
            error: function (e) {
              console.log("error: " + e);
            },
          });
        });
      },

      onNextPageOP: function () {
        this.CurrentPage += this.PageSize;
        this.fetchDataOP();
        this.getView().byId("idBtnBackFetchOP").setEnabled(true);
      },

      onBackPageOP: function () {
        if (this.CurrentPage >= this.PageSize) {
          this.CurrentPage -= this.PageSize;
          this.fetchDataOP();
        }
        if (this.CurrentPage < this.PageSize) {
          this.getView().byId("idBtnBackFetchOP").setEnabled(false);
        }
      },

      fetchDataOP: function () {
        var that = this;

        BusyIndicator.show(0);

        jQuery.ajax({
          type: "GET",
          headers: {
            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
          },
          contentType: "application/json",
          url: that.URL + `/getStatementLogs?PAGE=${that.CurrentPage}`,
          dataType: "json",
          async: true,

          success: function (data) {
            BusyIndicator.hide();
            if (data.data.length < 100) {
              that.getView().byId("idBtnNextFetchOP").setEnabled(false);
            } else {
              that.getView().byId("idBtnNextFetchOP").setEnabled(true);
            }

            // Loop through each group and its payouts
            data.data.forEach((group) => {
              group.showPDF = false;
              group.IETM.forEach((payout) => {
                // Set checkbox visibility for the main payout level
                payout.showPDF = true;
              });
            });
            // Set the sorted data to the model
            var oModelGetOperatedStatementTrigger = new JSONModel(data);
            oModelGetOperatedStatementTrigger.setSizeLimit(500);
            that
              .getView()
              .setModel(
                oModelGetOperatedStatementTrigger,
                "oModelGetOperatedStatementTrigger"
              );
            var startRecord = that.CurrentPage + 1;
            var endRecord = that.CurrentPage + data.data.length;
            that
              .getView()
              .getModel("oView")
              .setProperty(
                "/currentRangeOP",
                "Showing " + startRecord + " to " + endRecord
              );
          },
          error: function (e) {
            BusyIndicator.hide();
            console.log("error: " + e);
          },
        });
      },

      onClickMonthYear: function () {
        if (this.oQuill) {
          const range = this.oQuill.getSelection();
          if (range) {
            this.oQuill.insertText(range.index, " [Month/Year] ");
          } else {
            sap.m.MessageToast.show("Please place the cursor in the editor.");
          }
        } else {
          sap.m.MessageToast.show("Quill editor is not initialized.");
        }
      },

      onClickOwnersName: function () {
        if (this.oQuill) {
          const range = this.oQuill.getSelection();
          if (range) {
            this.oQuill.insertText(range.index, " [Owner's Name] ");
          } else {
            sap.m.MessageToast.show("Please place the cursor in the editor.");
          }
        } else {
          sap.m.MessageToast.show("Quill editor is not initialized.");
        }
      },

      getNonOpStatementTrigger: function () {
        var that = this;
        $.ajax({
          url: that.URL + "/getNonOpStatementTrigger",
          type: "GET",
          headers: {
            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
          },
          dataType: "json",
          async: true,
          contentType: "application/json",
          success: function (response) {
            response.data.map((element) => {
              if (element.MODIFIED_AT) {
                const date = new Date(element.MODIFIED_AT);
                element.MODIFIED_AT = date
                  .toISOString()
                  .slice(0, 19)
                  .replace("T", " ");
              }
            });
            if (Array.isArray(response.data)) {
              response.data.sort(function (a, b) {
                var dateA = new Date(a.MODIFIED_AT);
                var dateB = new Date(b.MODIFIED_AT);
                return dateB - dateA; // descending order
              });
              var firstElement = response.data[0];
              var oModelGetNonOpStatementTrigger =
                new sap.ui.model.json.JSONModel({ data: response.data });
              that
                .getView()
                .setModel(
                  oModelGetNonOpStatementTrigger,
                  "oModelGetNonOpStatementTrigger"
                );
              that.getView().byId("subjectNOPS").setValue(firstElement.SUBJECT);
              if (that.oQuillNOPS) {
                that.oQuillNOPS.clipboard.dangerouslyPasteHTML(
                  firstElement.MAIL_BODY
                );
              }
            } else {
              console.error("Received data is not an array:", response.data);
            }
          },
          error: function (e) {
            console.log("error: " + e);
          },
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
        setInterval(
          function () {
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
            var utcDateTimeString = `${utcMonth}/${utcDay}/${utcYear} ${utcHours}:${utcMinutes}:${utcSeconds}`;

            // Set the UTC time with AM/PM in the view
            that
              .getView()
              .byId("digitalClock")
              .setText(sTextServerTime + " " + utcDateTimeString);
            // Set the UTC time with AM/PM in the view
            that
              .getView()
              .byId("digitalClockk")
              .setText(sTextServerTime + " " + utcDateTimeString);
          }.bind(that),
          1000
        ); // Update every 1000 milliseconds (1 second)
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
        var sTextTransactionReplication = that.oResourceBundle.getText(
          "TransactionReplication"
        );
        var sTextRevenueTransaction =
          that.oResourceBundle.getText("RevenueTransaction");
        var sTexttablenameInterval =
          that.oResourceBundle.getText("tablenameInterval");
        var sTextSCH_ACDOCA_REPLICATION = that.oResourceBundle.getText(
          "SCH_ACDOCA_REPLICATION"
        );
        var sTextSCH_ACCT_DOC_REPLICATION = that.oResourceBundle.getText(
          "SCH_ACCT_DOC_REPLICATION"
        );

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
                auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
              },
              contentType: "application/json",
              url:
                that.URL + `/prajobscheduler?EXEC_TYPE=Cron&CREATED_BY=${that.globalModel.userinfoo}&SCH_NAME=` + TableName + CronYear + CronMonth + CronDay + CronDOW + CronHour + CronMinute + "&SECOND=0",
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
                data.data.forEach((element) => {
                  if (element.SCHEDULER_JOB_NAME === "SCH_ACDOCA_DEV") {
                    element.SCHEDULER_JOB_NAME = "Transaction Replication";
                  } else if (
                    element.SCHEDULER_JOB_NAME === "SCH_ACCT_DOC_DEV"
                  ) {
                    element.SCHEDULER_JOB_NAME = "Revenue Replication";
                  } else if (element.SCHEDULER_JOB_NAME === "SCH_T8JQ_DEV") {
                    element.SCHEDULER_JOB_NAME = "JV Owner Equity";
                  } else if (element.SCHEDULER_JOB_NAME === "SCH_T8JG_DEV") {
                    element.SCHEDULER_JOB_NAME = "Investment Group";
                  } else if (element.SCHEDULER_JOB_NAME === "SCH_BUT000_DEV") {
                    element.SCHEDULER_JOB_NAME = "BP General";
                  } else if (element.SCHEDULER_JOB_NAME === "SCH_MONTHLY_JOB") {
                    element.SCHEDULER_JOB_NAME =
                      "Monthly Process Monthly Job Scheduler";
                    that.CRON = element.CRON;
                    that.Interval = "Cron";
                  } else if (
                    element.SCHEDULER_JOB_NAME === "SCH_QUARTERLY_JOB"
                  ) {
                    element.SCHEDULER_JOB_NAME =
                      "Monthly Process Quarterly Job Scheduler";
                    that.CRON = element.CRON;
                    that.Interval = "Cron";
                  } else if (
                    element.SCHEDULER_JOB_NAME === "SCH_T8JV_REPLICATION"
                  ) {
                    element.SCHEDULER_JOB_NAME = "Joint Venture";
                  } else if (
                    element.SCHEDULER_JOB_NAME === "SCH_T8J9B_REPLICATION"
                  ) {
                    element.SCHEDULER_JOB_NAME = "Equity Description";
                  } else if (
                    element.SCHEDULER_JOB_NAME ===
                    "SCH_CVI_CUST_LINK_REPLICATION"
                  ) {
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
                that
                  .getView()
                  .setModel(oModelCronExpression, "oModelCronExpression");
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
        if (!document.getElementById("editor")) {
          var oHtml = new sap.ui.core.HTML({
            content: '<div id="editor" style="height: 200px;"></div>',
            afterRendering: function () {
              this._initializeQuillJS();
            }.bind(this),
          });
          oVBox.addItem(oHtml);
        } else {
        }
      },
      _createQuillJSContainerNOPS: function () {
        var oVBox = this.byId("QuillEditorContainerNOPS");
        if (!document.getElementById("quillEditorNOPS")) {
          var oHtml = new sap.ui.core.HTML({
            content: '<div id="quillEditorNOPS" style="height: 200px;"></div>',
            afterRendering: function () {
              this._initializeQuillJSNOPS();
            }.bind(this),
          });
          oVBox.addItem(oHtml);
        }
      },
      _initializeQuillJSNOPS: function () {
        const container = document.getElementById("quillEditorNOPS");

        if (container) {
          this.oQuillNOPS = new Quill(container, {
            theme: "snow",
            modules: {
              toolbar: [
                ["bold", "italic", "underline", "strike"],
                ["link", "image", "code-block"],
                [{ header: 1 }, { header: 2 }],
                [{ list: "ordered" }, { list: "bullet" }],
                [{ script: "sub" }, { script: "super" }],
                [{ indent: "-1" }, { indent: "+1" }],
                [{ direction: "rtl" }],
                [{ size: ["small", false, "large", "huge"] }],
                [{ color: [] }, { background: [] }],
                [{ font: [] }],
                [{ align: [] }],
                ["clean"],
              ],
            },
          });
          container.__quill = this.oQuillNOPS;
        }
      },

      _initializeQuillJS: function () {
        const container = document.getElementById("editor");
        if (container) {
          this.oQuill = new Quill(container, {
            theme: "snow",
            modules: {
              toolbar: [
                ["bold", "italic", "underline", "strike"],
                ["link", "image", "code-block"],
                [{ header: 1 }, { header: 2 }],
                [{ list: "ordered" }, { list: "bullet" }],
                [{ script: "sub" }, { script: "super" }],
                [{ indent: "-1" }, { indent: "+1" }],
                [{ direction: "rtl" }],
                [{ size: ["small", false, "large", "huge"] }],
                [{ color: [] }, { background: [] }],
                [{ font: [] }],
                [{ align: [] }],
                ["clean"],
              ],
            },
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
        var sTextTransactionReplication = that.oResourceBundle.getText(
          "TransactionReplication"
        );
        var sTextRevenueTransaction =
          that.oResourceBundle.getText("RevenueTransaction");
        var sTexttablenameInterval =
          that.oResourceBundle.getText("tablenameInterval");
        var sTextSCH_ACDOCA_REPLICATION = that.oResourceBundle.getText(
          "SCH_ACDOCA_REPLICATION"
        );
        var sTextSCH_ACCT_DOC_REPLICATION = that.oResourceBundle.getText(
          "SCH_ACCT_DOC_REPLICATION"
        );

        // Get the table name and scheduling interval
        let TableName = that.TableName;
        let onEvery = that.onEvery;

        // Check if the table name is provided
        if (!TableName == "" && onEvery) {
          if (TableName == "SCH_MONTHLY_JOB") {
            if (
              that.monthlyinterval === undefined ||
              that.monthlyinterval === "None"
            ) {
              MessageBox.warning("Please select the Interval");
            }
            if (that.monthlyinterval == "MONTHLY") {
              that.ScheduleURL =
                that.URL +
                `/prajobscheduler?EXEC_TYPE=Every&CREATED_BY=${that.globalModel.userinfoo}&SCH_NAME=SCH_MONTHLY_JOB` +
                onEvery +
                "&SECOND=0";
              (that.scheduleInterval = "Every Monthly"),
                (that.Interval = "MONTHLY");
            }
            if (that.monthlyinterval == "QUARTERLY") {
              that.ScheduleURL =
                that.URL +
                `/prajobscheduler?EXEC_TYPE=Every&CREATED_BY=${that.globalModel.userinfoo}&SCH_NAME=SCH_QUARTERLY_JOB` +
                onEvery +
                "&SECOND=0";
              (that.scheduleInterval = "Every Quarterly"),
                (that.Interval = "QUARTERLY");
            }
            if (that.ScheduleURL) {
              BusyIndicator.show(0);
              setTimeout(function () {
                BusyIndicator.hide();

                // Send an AJAX request to the server with the scheduling interval and table name
                jQuery.ajax({
                  type: "GET",
                  headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                  },
                  contentType: "application/json",
                  url: that.ScheduleURL,
                  dataType: "json",
                  async: false,
                  success: function (data) {
                    // Modify procedure names based on conditions
                    data.data.forEach((element) => {
                      if (element.SCHEDULER_JOB_NAME === "SCH_ACDOCA_DEV") {
                        element.SCHEDULER_JOB_NAME = "Transaction Replication";
                      } else if (
                        element.SCHEDULER_JOB_NAME === "SCH_ACCT_DOC_DEV"
                      ) {
                        element.SCHEDULER_JOB_NAME = "Revenue Replication";
                      } else if (
                        element.SCHEDULER_JOB_NAME === "SCH_T8JQ_DEV"
                      ) {
                        element.SCHEDULER_JOB_NAME = "JV Owner Equity";
                      } else if (
                        element.SCHEDULER_JOB_NAME === "SCH_T8JG_DEV"
                      ) {
                        element.SCHEDULER_JOB_NAME = "Investment Group";
                      } else if (
                        element.SCHEDULER_JOB_NAME === "SCH_BUT000_DEV"
                      ) {
                        element.SCHEDULER_JOB_NAME = "BP General";
                      } else if (
                        element.SCHEDULER_JOB_NAME === "SCH_MONTHLY_JOB"
                      ) {
                        element.SCHEDULER_JOB_NAME =
                          "Monthly Process Monthly Job Scheduler";
                        that.MonthlyCRON = element.CRON;
                      } else if (
                        element.SCHEDULER_JOB_NAME === "SCH_QUARTERLY_JOB"
                      ) {
                        element.SCHEDULER_JOB_NAME =
                          "Monthly Process Quarterly Job Scheduler";
                        that.QuartCRON = element.CRON;
                      } else if (
                        element.SCHEDULER_JOB_NAME === "SCH_T8JV_REPLICATION"
                      ) {
                        element.SCHEDULER_JOB_NAME = "Joint Venture";
                      } else if (
                        element.SCHEDULER_JOB_NAME === "SCH_T8J9B_REPLICATION"
                      ) {
                        element.SCHEDULER_JOB_NAME = "Equity Description";
                      } else if (
                        element.SCHEDULER_JOB_NAME ===
                        "SCH_CVI_CUST_LINK_REPLICATION"
                      ) {
                        element.SCHEDULER_JOB_NAME = "Assignment";
                      }
                    });
                    // Set the response data as models for the view
                    var oModelJobEvery = new JSONModel(data);
                    that.getView().setModel(oModelJobEvery, "oModelJobEvery");
                    var oModelCronExpression = new JSONModel(data);
                    that
                      .getView()
                      .setModel(oModelCronExpression, "oModelCronExpression");
                    if (that.monthlyinterval == "MONTHLY") {
                      that.CRON_Value = that.MonthlyCRON;
                    }
                    if (that.monthlyinterval == "QUARTERLY") {
                      that.CRON_Value = that.QuartCRON;
                    }

                    const inputdata = {
                      SCHEDULED_INTERVAL: that.scheduleInterval,
                      CRON_VALUE: that.CRON_Value,
                      INTERVAL: that.Interval,
                      CREATED_BY: that.globalModel.userinfoo,
                    };
                    $.ajax({
                      url: that.URL + "/postmonproschedulerinput",
                      method: "POST",
                      headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                      },
                      contentType: "application/json",
                      data: JSON.stringify(inputdata),
                      success: function (response) {
                        that.onLoadMonthlyProcessJob();
                        MessageBox.success(
                          "Monthly Process Job Scheduled successfully"
                        );
                      },
                      error: function (error) {
                        MessageBox.error(error.responseText);
                      },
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
            }
          } else {
            BusyIndicator.show(0);
            setTimeout(function () {
              BusyIndicator.hide();

              // Send an AJAX request to the server with the scheduling interval and table name
              jQuery.ajax({
                type: "GET",
                headers: {
                  auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                },
                contentType: "application/json",
                url:
                  that.URL +
                  `/prajobscheduler?EXEC_TYPE=Every&CREATED_BY=${that.globalModel.userinfoo}&SCH_NAME=` +
                  TableName +
                  onEvery +
                  "&SECOND=0",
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
                  data.data.forEach((element) => {
                    if (element.SCHEDULER_JOB_NAME === "SCH_ACDOCA_DEV") {
                      element.SCHEDULER_JOB_NAME = "Transaction Replication";
                    } else if (
                      element.SCHEDULER_JOB_NAME === "SCH_ACCT_DOC_DEV"
                    ) {
                      element.SCHEDULER_JOB_NAME = "Revenue Replication";
                    } else if (element.SCHEDULER_JOB_NAME === "SCH_T8JQ_DEV") {
                      element.SCHEDULER_JOB_NAME = "JV Owner Equity";
                    } else if (element.SCHEDULER_JOB_NAME === "SCH_T8JG_DEV") {
                      element.SCHEDULER_JOB_NAME = "Investment Group";
                    } else if (
                      element.SCHEDULER_JOB_NAME === "SCH_BUT000_DEV"
                    ) {
                      element.SCHEDULER_JOB_NAME = "BP General";
                    } else if (
                      element.SCHEDULER_JOB_NAME === "SCH_MONTHLY_JOB"
                    ) {
                      element.SCHEDULER_JOB_NAME =
                        "Monthly Process Monthly Job Scheduler";
                      that.CRON = element.CRON;
                      that.Interval = "Every Monthly";
                    } else if (
                      element.SCHEDULER_JOB_NAME === "SCH_QUARTERLY_JOB"
                    ) {
                      element.SCHEDULER_JOB_NAME =
                        "Monthly Process Quarterly Job Scheduler";
                      that.CRON = element.CRON;
                      that.Interval = "Every Quarterly";
                    } else if (
                      element.SCHEDULER_JOB_NAME === "SCH_T8JV_REPLICATION"
                    ) {
                      element.SCHEDULER_JOB_NAME = "Joint Venture";
                    } else if (
                      element.SCHEDULER_JOB_NAME === "SCH_T8J9B_REPLICATION"
                    ) {
                      element.SCHEDULER_JOB_NAME = "Equity Description";
                    } else if (
                      element.SCHEDULER_JOB_NAME ===
                      "SCH_CVI_CUST_LINK_REPLICATION"
                    ) {
                      element.SCHEDULER_JOB_NAME = "Assignment";
                    }
                  });
                  // Set the response data as models for the view
                  var oModelJobEvery = new JSONModel(data);
                  that.getView().setModel(oModelJobEvery, "oModelJobEvery");
                  var oModelCronExpression = new JSONModel(data);
                  that
                    .getView()
                    .setModel(oModelCronExpression, "oModelCronExpression");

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

      onPressSchedule: function () {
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
          MessageBox.warning("Please select the Interval");
        } else {
          let inputdata = {
            SCHEDULED_INTERVAL: that.Interval,
            CRON_VALUE: that.CRON,
            INTERVAL: that.monthlyinterval,
            // "SCHEDULED_GROUP_MONTH": output,
            CREATED_BY: that.globalModel.userinfoo,
          };

          $.ajax({
            url: that.URL + "/postmonproschedulerinput",
            method: "POST",
            headers: {
              auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
            },
            contentType: "application/json",
            data: JSON.stringify(inputdata),
            success: function (response) {
              that.onLoadMonthlyProcessJob();
              MessageBox.success("Monthly Process Job Scheduled successfully");
            },
            error: function (error) {
              MessageBox.error(error.responseText);
            },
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
        var sTextTransactionReplication = that.oResourceBundle.getText(
          "TransactionReplication"
        );
        var sTextRevenueTransaction =
          that.oResourceBundle.getText("RevenueTransaction");
        var sTextSCH_ACDOCA_REPLICATION = that.oResourceBundle.getText(
          "SCH_ACDOCA_REPLICATION"
        );
        var sTextSCH_ACCT_DOC_REPLICATION = that.oResourceBundle.getText(
          "SCH_ACCT_DOC_REPLICATION"
        );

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
          that._createQUILJSContainer();
          that.getOperatedStatementTrigger();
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
        let accountingmonth = that.byId("accountingmonth");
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
        var oSelectedItem = this.getView()
          .byId("radiobutton5")
          .getSelectedIndex();

        // Check the selected index and perform actions accordingly
        if (oSelectedItem === 0) {
          // Loop through the options and select them
          day1
            .getDomRef()
            .querySelectorAll("option[selected]")
            .forEach(function (option) {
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
          day1
            .getDomRef()
            .querySelectorAll("option[selected]")
            .forEach(function (option) {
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
        var oSelectedItem = this.getView()
          .byId("radiobutton4")
          .getSelectedIndex();

        // Check the selected index and perform actions accordingly
        if (oSelectedItem === 0) {
          // Loop through the options and select them
          months1
            .getDomRef()
            .querySelectorAll("option[selected]")
            .forEach(function (option) {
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
          months1
            .getDomRef()
            .querySelectorAll("option[selected]")
            .forEach(function (option) {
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
        var oSelectedItem = this.getView()
          .byId("radiobutton3")
          .getSelectedIndex();

        // Check the selected index and perform actions accordingly
        if (oSelectedItem === 0) {
          // Loop through the options and select them
          days1
            .getDomRef()
            .querySelectorAll("option[selected]")
            .forEach(function (option) {
              option.selected = true;
            });
          var aOptions = days1.getDomRef().options;
          for (var i = 0; i < aOptions.length; i++) {
            aOptions[i].disabled = true;
          }

          // Loop through the options and select them
          days2
            .getDomRef()
            .querySelectorAll("option[selected]")
            .forEach(function (option) {
              option.selected = true;
            });
          var aOptions = days2.getDomRef().options;
          for (var i = 0; i < aOptions.length; i++) {
            aOptions[i].disabled = true;
          }

          // Loop through the options and select them
          days3
            .getDomRef()
            .querySelectorAll("option[selected]")
            .forEach(function (option) {
              option.selected = true;
            });
          var aOptions = days3.getDomRef().options;
          for (var i = 0; i < aOptions.length; i++) {
            aOptions[i].disabled = true;
          }
        }
        if (oSelectedItem === 1) {
          // Loop through the options and unselect them
          days1
            .getDomRef()
            .querySelectorAll("option[selected]")
            .forEach(function (option) {
              option.selected = false;
            });
          var aOptions = days1.getDomRef().options;
          for (var i = 0; i < aOptions.length; i++) {
            aOptions[i].disabled = false;
          }

          // Loop through the options and unselect them
          days2
            .getDomRef()
            .querySelectorAll("option[selected]")
            .forEach(function (option) {
              option.selected = false;
            });
          var aOptions = days2.getDomRef().options;
          for (var i = 0; i < aOptions.length; i++) {
            aOptions[i].disabled = false;
          }

          // Loop through the options and unselect them
          days3
            .getDomRef()
            .querySelectorAll("option[selected]")
            .forEach(function (option) {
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
        var oSelectedItem = this.getView()
          .byId("radiobutton2")
          .getSelectedIndex();

        // Check the selected index and perform actions accordingly
        if (oSelectedItem === 0) {
          // Loop through the options and select them
          hour1
            .getDomRef()
            .querySelectorAll("option[selected]")
            .forEach(function (option) {
              option.selected = true;
            });
          var aOptions = hour1.getDomRef().options;
          for (var i = 0; i < aOptions.length; i++) {
            aOptions[i].disabled = true;
          }

          // Loop through the options and select them
          hour2
            .getDomRef()
            .querySelectorAll("option[selected]")
            .forEach(function (option) {
              option.selected = true;
            });
          var aOptions = hour2.getDomRef().options;
          for (var i = 0; i < aOptions.length; i++) {
            aOptions[i].disabled = true;
          }
        }
        if (oSelectedItem === 1) {
          // Loop through the options and unselect them
          hour1
            .getDomRef()
            .querySelectorAll("option[selected]")
            .forEach(function (option) {
              option.selected = false;
            });
          var aOptions = hour1.getDomRef().options;
          for (var i = 0; i < aOptions.length; i++) {
            aOptions[i].disabled = false;
          }

          // Loop through the options and unselect them
          hour2
            .getDomRef()
            .querySelectorAll("option[selected]")
            .forEach(function (option) {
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
        var oSelectedItem = this.getView()
          .byId("radiobutton1")
          .getSelectedIndex();

        // Check the selected index and perform actions accordingly
        if (oSelectedItem === 0) {
          // Loop through the options and select them
          minute1
            .getDomRef()
            .querySelectorAll("option[selected]")
            .forEach(function (option) {
              option.selected = true;
            });
          var aOptions = minute1.getDomRef().options;
          for (var i = 0; i < aOptions.length; i++) {
            aOptions[i].disabled = true;
          }

          // Loop through the options and select them
          minute2
            .getDomRef()
            .querySelectorAll("option[selected]")
            .forEach(function (option) {
              option.selected = true;
            });
          var aOptions = minute2.getDomRef().options;
          for (var i = 0; i < aOptions.length; i++) {
            aOptions[i].disabled = true;
          }

          // Loop through the options and select them
          minute3
            .getDomRef()
            .querySelectorAll("option[selected]")
            .forEach(function (option) {
              option.selected = true;
            });
          var aOptions = minute3.getDomRef().options;
          for (var i = 0; i < aOptions.length; i++) {
            aOptions[i].disabled = true;
          }

          // Loop through the options and select them
          minute4
            .getDomRef()
            .querySelectorAll("option[selected]")
            .forEach(function (option) {
              option.selected = true;
            });
          var aOptions = minute4.getDomRef().options;
          for (var i = 0; i < aOptions.length; i++) {
            aOptions[i].disabled = true;
          }

          // Loop through the options and select them
          minute5
            .getDomRef()
            .querySelectorAll("option[selected]")
            .forEach(function (option) {
              option.selected = true;
            });
          var aOptions = minute5.getDomRef().options;
          for (var i = 0; i < aOptions.length; i++) {
            aOptions[i].disabled = true;
          }
        }
        if (oSelectedItem === 1) {
          // Loop through the options and unselect them
          minute1
            .getDomRef()
            .querySelectorAll("option[selected]")
            .forEach(function (option) {
              option.selected = false;
            });
          var aOptions = minute1.getDomRef().options;
          for (var i = 0; i < aOptions.length; i++) {
            aOptions[i].disabled = false;
          }

          // Loop through the options and unselect them
          minute2
            .getDomRef()
            .querySelectorAll("option[selected]")
            .forEach(function (option) {
              option.selected = false;
            });
          var aOptions = minute2.getDomRef().options;
          for (var i = 0; i < aOptions.length; i++) {
            aOptions[i].disabled = false;
          }

          // Loop through the options and unselect them
          minute3
            .getDomRef()
            .querySelectorAll("option[selected]")
            .forEach(function (option) {
              option.selected = false;
            });
          var aOptions = minute3.getDomRef().options;
          for (var i = 0; i < aOptions.length; i++) {
            aOptions[i].disabled = false;
          }
          // Loop through the options and unselect them
          minute4
            .getDomRef()
            .querySelectorAll("option[selected]")
            .forEach(function (option) {
              option.selected = false;
            });
          var aOptions = minute4.getDomRef().options;
          for (var i = 0; i < aOptions.length; i++) {
            aOptions[i].disabled = false;
          }
          // Loop through the options and unselect them
          minute5
            .getDomRef()
            .querySelectorAll("option[selected]")
            .forEach(function (option) {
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
        var oSelectedItem = this.getView()
          .byId("radiobutton6")
          .getSelectedIndex();

        // Check the selected index and perform actions accordingly
        if (oSelectedItem === 0) {
          // Loop through the options and select them
          select
            .getDomRef()
            .querySelectorAll("option[selected]")
            .forEach(function (option) {
              option.selected = true;
            });
          var aOptions = select.getDomRef().options;
          for (var i = 0; i < aOptions.length; i++) {
            aOptions[i].disabled = true;
          }
        }
        if (oSelectedItem === 1) {
          // Loop through the options and unselect them
          select
            .getDomRef()
            .querySelectorAll("option[selected]")
            .forEach(function (option) {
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
        var oSelectedItem = this.getView()
          .byId("radiobutton")
          .getSelectedIndex();
        // Get references to relevant UI elements
        var oDropdown = this.byId("table1");
        var oCronExp = this.byId("cronexp");
        let oSubmitVisible =
          this.globalModel.oUserPermissions.ADMIN_JOB_SCHEDULER_CREATE_STATUS;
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
        if (
          selectedMinutes1.length === 0 &&
          selectedMinutes2.length === 0 &&
          selectedMinutes3.length === 0 &&
          selectedMinutes4.length === 0 &&
          selectedMinutes5.length === 0
        ) {
          this.selectedMinutes = "*";
        }

        // Combine selected minutes into a single string
        var selectedMinutesAll = [
          selectedMinutes1,
          selectedMinutes2,
          selectedMinutes3,
          selectedMinutes4,
          selectedMinutes5,
        ];

        // Join the individual minute values into a single string

        selectedMinutesAll = selectedMinutesAll.filter((element) => {
          return element.length > 0;
        });

        const selectedMinutes =
          selectedMinutesAll.length > 0
            ? selectedMinutesAll.join(",")
            : selectedMinutesAll[0];
        this.selectedMinutes = selectedMinutes;

        if (
          this.selectedMinutes ==
            "0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59" ||
          this.selectedMinutes == ""
        ) {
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
          this.selectedHours = "*";
        }
        if (selectedHour1.length === 0 || selectedHour2.length === 0) {
          const selectedHoursAll = [selectedHour1, selectedHour2];

          // Join the individual minute values into a single string
          const selectedHours = selectedHoursAll.join("");
          this.selectedHours = selectedHours;
        } else {
          const selectedHoursAll = [selectedHour1, selectedHour2];
          // Join the individual minute values into a single string
          const selectedHours = selectedHoursAll.join(",");
          this.selectedHours = selectedHours;
          if (
            this.selectedHours ==
            "0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23"
          ) {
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
        if (
          selectedDays1.length === 0 &&
          selectedDays2.length === 0 &&
          selectedDays3.length === 0
        ) {
          this.selectedDays = "*";
        }

        var selectedDaysAll = [selectedDays1, selectedDays2, selectedDays3];
        // Join the individual minute values into a single string
        selectedDaysAll = selectedDaysAll.filter((element) => {
          return element.length > 0;
        });

        const selectedDays =
          selectedDaysAll.length > 0
            ? selectedDaysAll.join(",")
            : selectedDaysAll[0];
        this.selectedDays = selectedDays;

        if (
          this.selectedDays ==
            "1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31" ||
          this.selectedDays == ""
        ) {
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

        if (
          this.selectedMonths == "1,2,3,4,5,6,7,8,9,10,11,12" ||
          this.selectedMonths == ""
        ) {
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

        if (
          this.selectedDOW == "sun,mon,tue,wed,thu,fri,sat" ||
          this.selectedDOW == ""
        ) {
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

        if (
          this.selectedYear ==
            "2023,2024,2025,2026,2027,2028,2029,2030,2031,2032,2033,2034" ||
          this.selectedYear == ""
        ) {
          this.selectedYear = "*";
        } else {
          this.selectedYear;
        }
        var that = this;

        // Get the i18n resource bundle
        var sTextTransactionReplication = that.oResourceBundle.getText(
          "TransactionReplication"
        );
        var sTextRevenueTransaction =
          that.oResourceBundle.getText("RevenueTransaction");
        var sTexttablenameInterval =
          that.oResourceBundle.getText("tablenameInterval");
        var sTextSCH_ACDOCA_REPLICATION = that.oResourceBundle.getText(
          "SCH_ACDOCA_REPLICATION"
        );
        var sTextSCH_ACCT_DOC_REPLICATION = that.oResourceBundle.getText(
          "SCH_ACCT_DOC_REPLICATION"
        );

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
                auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
              },
              contentType: "application/json",
              url:
                that.URL +
                `/prajobscheduler?EXEC_TYPE=Manually&CREATED_BY=${that.globalModel.userinfoo}&SCH_NAME=` +
                TableName +
                "&MINUTE=" +
                selectedMinute +
                "&HOUR=" +
                selectedHours +
                "&DAY=" +
                selectedDay +
                "&DOW=" +
                selectedDOWs +
                "&MONTH=" +
                selectedMonth +
                "&YEAR=" +
                selectedYears +
                "&SECOND=0",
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
                data.data.forEach((element) => {
                  if (element.SCHEDULER_JOB_NAME === "SCH_ACDOCA_DEV") {
                    element.SCHEDULER_JOB_NAME = "Transaction Replication";
                  } else if (
                    element.SCHEDULER_JOB_NAME === "SCH_ACCT_DOC_DEV"
                  ) {
                    element.SCHEDULER_JOB_NAME = "Revenue Replication";
                  } else if (element.SCHEDULER_JOB_NAME === "SCH_T8JQ_DEV") {
                    element.SCHEDULER_JOB_NAME = "JV Owner Equity";
                  } else if (element.SCHEDULER_JOB_NAME === "SCH_T8JG_DEV") {
                    element.SCHEDULER_JOB_NAME = "Investment Group";
                  } else if (element.SCHEDULER_JOB_NAME === "SCH_BUT000_DEV") {
                    element.SCHEDULER_JOB_NAME = "BP General";
                  } else if (element.SCHEDULER_JOB_NAME === "SCH_MONTHLY_JOB") {
                    element.SCHEDULER_JOB_NAME =
                      "Monthly Process Monthly Job Scheduler";
                    that.CRON = element.CRON;
                    that.Interval = "Manual";
                  } else if (
                    element.SCHEDULER_JOB_NAME === "SCH_QUARTERLY_JOB"
                  ) {
                    element.SCHEDULER_JOB_NAME =
                      "Monthly Process Quarterly Job Scheduler";
                    that.CRON = element.CRON;
                    that.Interval = "Manual";
                  } else if (
                    element.SCHEDULER_JOB_NAME === "SCH_T8JV_REPLICATION"
                  ) {
                    element.SCHEDULER_JOB_NAME = "Joint Venture";
                  } else if (
                    element.SCHEDULER_JOB_NAME === "SCH_T8J9B_REPLICATION"
                  ) {
                    element.SCHEDULER_JOB_NAME = "Equity Description";
                  } else if (
                    element.SCHEDULER_JOB_NAME ===
                    "SCH_CVI_CUST_LINK_REPLICATION"
                  ) {
                    element.SCHEDULER_JOB_NAME = "Assignment";
                  }
                });

                // Set the response data to models for binding
                var oModelJob = new JSONModel(data);
                that.getView().setModel(oModelJob, "oModelJob");

                var oModelCronExpression = new JSONModel(data);
                that
                  .getView()
                  .setModel(oModelCronExpression, "oModelCronExpression");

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
        var sTextTransactionReplication = that.oResourceBundle.getText(
          "TransactionReplication"
        );
        var sTextRevenueTransaction =
          that.oResourceBundle.getText("RevenueTransaction");
        // Show Busy Indicator during the AJAX request
        BusyIndicator.show(0);

        // Use setTimeout to simulate asynchronous behavior (for demonstration purposes)
        setTimeout(function () {
          // Hide Busy Indicator after the delay
          BusyIndicator.hide();

          // Make an AJAX request to get automated replication data
          $.ajax({
            url: that.URL + "/acdocajoblogs",
            type: "GET",
            headers: {
              auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
            },
            dataType: "json",
            async: false,
            contentType: "application/json",
            success: function (data) {
              // Format date fields and modify task names
              data.data.forEach((element) => {
                if (element.START_TIME) {
                  var date = element.START_TIME.toString();
                  var dataArray = date.split("");
                  var format =
                    dataArray[5] +
                    "" +
                    dataArray[6] +
                    "-" +
                    dataArray[8] +
                    "" +
                    dataArray[9] +
                    "-" +
                    dataArray[0] +
                    "" +
                    dataArray[1] +
                    "" +
                    dataArray[2] +
                    "" +
                    dataArray[3] +
                    " " +
                    dataArray[11] +
                    "" +
                    dataArray[12] +
                    "" +
                    dataArray[13] +
                    "" +
                    dataArray[14] +
                    "" +
                    dataArray[15] +
                    "" +
                    dataArray[16] +
                    "" +
                    dataArray[17] +
                    "" +
                    dataArray[18];
                  element.START_TIME_FORMAT = format.toString();
                } else {
                  element.START_TIME_FORMAT = "";
                }
                if (element.END_TIME) {
                  var date = element.END_TIME.toString();
                  var dataArray = date.split("");
                  var format =
                    dataArray[5] +
                    "" +
                    dataArray[6] +
                    "-" +
                    dataArray[8] +
                    "" +
                    dataArray[9] +
                    "-" +
                    dataArray[0] +
                    "" +
                    dataArray[1] +
                    "" +
                    dataArray[2] +
                    "" +
                    dataArray[3] +
                    " " +
                    dataArray[11] +
                    "" +
                    dataArray[12] +
                    "" +
                    dataArray[13] +
                    "" +
                    dataArray[14] +
                    "" +
                    dataArray[15] +
                    "" +
                    dataArray[16] +
                    "" +
                    dataArray[17] +
                    "" +
                    dataArray[18];
                  element.END_TIME_FORMAT = format.toString();
                } else {
                  element.END_TIME_FORMAT = "";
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
              that
                .getView()
                .setModel(
                  oModelAutomatingReplication,
                  "oModelAutomatingReplication"
                );
            },
            error: function (e) {
              console.log("error: " + e);
            },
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
        var sTextTransactionReplication = that.oResourceBundle.getText(
          "TransactionReplication"
        );
        var sTextRevenueTransaction =
          that.oResourceBundle.getText("RevenueTransaction");

        // Show Busy Indicator during the AJAX request
        BusyIndicator.show(0);

        // Use setTimeout to simulate asynchronous behavior (for demonstration purposes)
        setTimeout(function () {
          // Hide Busy Indicator after the delay
          BusyIndicator.hide();

          // Make an AJAX request to get cron expression data
          $.ajax({
            url: that.URL + "/pracronexpression",
            type: "GET",
            headers: {
              auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
            },
            dataType: "json",
            async: false,
            contentType: "application/json",
            success: function (data) {
              // Modify procedure names based on conditions
              data.data.forEach((element) => {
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
                  element.SCHEDULER_JOB_NAME =
                    "Monthly Process Monthly Job Scheduler";
                  that.CRON = element.CRON;
                } else if (element.SCHEDULER_JOB_NAME === "SCH_QUARTERLY_JOB") {
                  element.SCHEDULER_JOB_NAME =
                    "Monthly Process Quarterly Job Scheduler";
                  that.CRON = element.CRON;
                } else if (
                  element.SCHEDULER_JOB_NAME === "SCH_T8JV_REPLICATION"
                ) {
                  element.SCHEDULER_JOB_NAME = "Joint Venture";
                } else if (
                  element.SCHEDULER_JOB_NAME === "SCH_T8J9B_REPLICATION"
                ) {
                  element.SCHEDULER_JOB_NAME = "Equity Description";
                } else if (
                  element.SCHEDULER_JOB_NAME === "SCH_CVI_CUST_LINK_REPLICATION"
                ) {
                  element.SCHEDULER_JOB_NAME = "Assignment";
                }
              });

              // Set the response data to a model for binding
              var oModelCronExpression = new JSONModel(data);
              that
                .getView()
                .setModel(oModelCronExpression, "oModelCronExpression");
            },
            error: function (e) {
              console.log("error: " + e);
            },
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
        if (
          this.TableName !== "OPS" &&
          this.TableName !== "NOPS" &&
          this.TableName !== "SCH_MONTHLY_JOB"
        ) {
          BusyIndicator.show();

          $.ajax({
            url:
              that.URL +
              "/pracronexpression_re?JOB_NAME='" +
              this.TableName +
              "'",
            type: "GET",
            headers: {
              auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
            },
            dataType: "json",
            async: false,
            contentType: "application/json",
            success: function (data) {
              // Modify procedure names based on conditions
              BusyIndicator.hide();
              if (data.data.length > 0) {
                let aData = data.data[0];
                var oModelCronExpression = new JSONModel(data.data);
                that
                  .getView()
                  .setModel(oModelCronExpression, "oModelEditCronExpression");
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
                MessageBox.error(sNoJob);
              }
            },
            error: function (e) {
              BusyIndicator.hide();
              MessageBox.error(e.responseText);
            },
          });
        }
      },
      setComboboxFromCron: function (aData) {
        var combobox = this.getView().byId("table1");

        var cronParts = aData.CRON_TYPE.split(" ");

        var secondPart = cronParts[6];
        var minutePart = cronParts[5];
        var hourPart = cronParts[4];
        var dayOfWeekPart = cronParts[3];
        var dayPart = cronParts[2];
        var monthPart = cronParts[1];
        var yearPart = cronParts[0];

        var comboboxValue;

        if (
          minutePart === "*/1" &&
          hourPart === "*" &&
          dayPart === "*" &&
          monthPart === "*" &&
          dayOfWeekPart === "*" &&
          yearPart === "*" &&
          secondPart === "0"
        ) {
          comboboxValue = "1 Minute";
        } else if (
          minutePart === "*/5" &&
          hourPart === "*" &&
          dayPart === "*" &&
          monthPart === "*" &&
          dayOfWeekPart === "*" &&
          yearPart === "*" &&
          secondPart === "0"
        ) {
          comboboxValue = "5 Minutes";
        } else if (
          minutePart === "*/10" &&
          hourPart === "*" &&
          dayPart === "*" &&
          monthPart === "*" &&
          dayOfWeekPart === "*" &&
          yearPart === "*" &&
          secondPart === "0"
        ) {
          comboboxValue = "10 Minutes";
        } else if (
          minutePart === "*/15" &&
          hourPart === "*" &&
          dayPart === "*" &&
          monthPart === "*" &&
          dayOfWeekPart === "*" &&
          yearPart === "*" &&
          secondPart === "0"
        ) {
          comboboxValue = "15 Minutes";
        } else if (
          minutePart === "*/30" &&
          hourPart === "*" &&
          dayPart === "*" &&
          monthPart === "*" &&
          dayOfWeekPart === "*" &&
          yearPart === "*" &&
          secondPart === "0"
        ) {
          comboboxValue = "30 Minutes";
        } else if (
          minutePart === "0" &&
          hourPart === "*/1" &&
          dayPart === "*" &&
          monthPart === "*" &&
          dayOfWeekPart === "*" &&
          yearPart === "*" &&
          secondPart === "0"
        ) {
          comboboxValue = "1 Hour";
        } else if (
          minutePart === "0" &&
          hourPart === "*/3" &&
          dayPart === "*" &&
          monthPart === "*" &&
          dayOfWeekPart === "*" &&
          yearPart === "*" &&
          secondPart === "0"
        ) {
          comboboxValue = "3 Hours";
        } else if (
          minutePart === "0" &&
          hourPart === "*/6" &&
          dayPart === "*" &&
          monthPart === "*" &&
          dayOfWeekPart === "*" &&
          yearPart === "*" &&
          secondPart === "0"
        ) {
          comboboxValue = "6 Hours";
        } else if (
          minutePart === "0" &&
          hourPart === "*/12" &&
          dayPart === "*" &&
          monthPart === "*" &&
          dayOfWeekPart === "*" &&
          yearPart === "*" &&
          secondPart === "0"
        ) {
          comboboxValue = "12 Hours";
        } else if (
          minutePart === "0" &&
          hourPart === "*/23" &&
          dayPart === "*" &&
          monthPart === "*" &&
          yearPart === "*" &&
          secondPart === "0"
        ) {
          comboboxValue = "1 Day";
        } else if (
          minutePart === "0" &&
          hourPart === "0" &&
          dayPart === "*/1" &&
          monthPart === "*" &&
          dayOfWeekPart === "sun" &&
          yearPart === "*" &&
          secondPart === "0"
        ) {
          comboboxValue = "1 Week";
        } else {
          comboboxValue = ""; // Default or error value
        }
        combobox.setSelectedKey(comboboxValue);
      },
      setCronExpressionValue: function (aData) {
        let sCronExp = aData.CRON_TYPE;
        sCronExp = sCronExp.replace(/ /g, "-");
        let lastIndex = sCronExp.lastIndexOf("-");
        let trimmedExpression = sCronExp.slice(0, lastIndex);
        this.getView().byId("cronexp").setValue(trimmedExpression);
      },
      setCronManually: function (aData) {
        var aData = this.getView()
          .getModel("oModelEditCronExpression")
          .getData()[0];
        var cronParts = aData.CRON_TYPE.split(" ");

        setTimeout(
          function () {
            this.onHtmlSelCronExpression(cronParts);
          }.bind(this),
          1000
        );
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
            values.split(",").forEach((value) => {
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
          setOption("minute1", minute);
          setOption("minute2", minute);
          setOption("minute3", minute);
          setOption("minute4", minute);
          setOption("minute5", minute);
        }

        // Set selected options for hours
        if (hour === "*") {
          this.getView().byId("radiobutton2").setSelectedIndex(0);
          this.onRadioSelectHours();
        } else {
          this.getView().byId("radiobutton2").setSelectedIndex(1);
          this.onRadioSelectHours();

          setOption("hour1", hour);
          setOption("hour2", hour);
        }
        // Set selected options for days of month
        if (dayOfMonth === "*") {
          this.getView().byId("radiobutton3").setSelectedIndex(0);
          this.onRadioSelectDays();
        } else {
          this.getView().byId("radiobutton3").setSelectedIndex(1);
          this.onRadioSelectDays();

          setOption("days1", dayOfMonth);
          setOption("days2", dayOfMonth);
          setOption("days3", dayOfMonth);
        }
        if (month === "*") {
          this.getView().byId("radiobutton4").setSelectedIndex(0);
          this.onRadioSelectMonths();
        } else {
          this.getView().byId("radiobutton4").setSelectedIndex(1);
          this.onRadioSelectMonths();

          // Set selected options for months
          var monthNames = [
            "January",
            "February",
            "March",
            "April",
            "May",
            "June",
            "July",
            "August",
            "September",
            "October",
            "November",
            "December",
          ];
          var monthIndexes = month.split(",").map((m) => parseInt(m) - 1);
          monthIndexes.forEach((monthIndex) => {
            if (monthIndex >= 0 && monthIndex < 12) {
              setOption("months1", monthNames[monthIndex]);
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
            sun: "Sunday",
            mon: "Monday",
            tue: "Tuesday",
            wed: "Wednesday",
            thu: "Thursday",
            fri: "Friday",
            sat: "Saturday",
          };
          dayOfWeek.split(",").forEach((dow) => {
            var dayOfWeekFullName =
              dayOfWeekNames[dow.toLowerCase()] || dayOfWeekNames[dow];
            if (dayOfWeekFullName) {
              setOption("day1", dayOfWeekFullName);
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

          setOption("yearsselect", year);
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
        document.getElementById("minute1").selectedIndex = 0;
        document.getElementById("minute2").selectedIndex = -1; // Set to default state, adjust if necessary
        document.getElementById("minute3").selectedIndex = -1;
        document.getElementById("minute4").selectedIndex = -1;
        document.getElementById("minute5").selectedIndex = -1;

        // Reset hours
        document.getElementById("hour1").selectedIndex = 0;
        document.getElementById("hour2").selectedIndex = -1;

        // Reset days of month
        document.getElementById("days1").selectedIndex = -1;
        document.getElementById("days2").selectedIndex = -1;
        document.getElementById("days3").selectedIndex = -1;

        // Reset months
        document.getElementById("months1").selectedIndex = 0;

        // Reset days of week
        document.getElementById("day1").selectedIndex = 0;

        // Reset years
        document.getElementById("yearsselect").selectedIndex = 0;
      },
      postStatementGenerationCron: function () {
        var sSubject = this.byId("subject").getValue();
        // var oRichTextEditor = this.byId("myRTE");
        // var sMailBodyHtml = oRichTextEditor.getValue();
        var Mailbodytext = this.oQuill.root.innerText;
        var mailbodyop = this.oQuill.root.innerHTML;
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
        if (Mailbodytext === "\n") {
          MessageBox.error("Mail Body cannot be empty.");
          return;
        }

        var that = this;

        // Construct the payload
        var payload = {
          SUBJECT: sSubject,
          MAIL_BODY: mailbodyop,
        };

        var oRadioGroup = this.byId("radioButtonGroupId");
        var sScheduleDuration = oRadioGroup.getSelectedButton().getText();
        var CRONpayload = {
          DURATION: sScheduleDuration,
        };
        BusyIndicator.show(0);
        var that = this;
        $.ajax({
          url: that.URL + "/updatecronJob",
          method: "PUT",
          headers: {
            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
          },
          contentType: "application/json",
          data: JSON.stringify(CRONpayload),
          success: function (response) {
            // MessageBox.success("Schedule Duration Updated Successfully");
            $.ajax({
              url: that.URL + "/putStatementGenerationMailBody",
              method: "PUT",
              headers: {
                auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
              },
              contentType: "application/json",
              data: JSON.stringify(payload),
              success: function (response) {
                BusyIndicator.hide();

                // Make an AJAX request to get cron expression data
                // Show busy indicator during the asynchronous operation
                BusyIndicator.show(0);
                // setTimeout(function () {
                // Hide busy indicator after a delay
                // Make AJAX request to update job scheduler
                $.ajax({
                  url: "https://poc-mc10-org-poc-mc-space10-payout-cron-srv.cfapps.us10-001.hana.ondemand.com/getStatementNewChanges",
                  type: "GET",
                  headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                  },
                  dataType: "json",
                  async: false,
                  contentType: "application/json",
                  success: function (data) {
                    // console.log("Data", data);
                    that.getOperatedStatementTrigger();
                    BusyIndicator.hide();
                    MessageBox.success(
                      "Operated Payout Statement Scheduled  Successfully"
                    );
                  },
                  error: function (e) {
                    BusyIndicator.hide();
                    // var response = JSON.parse(e.responseText);
                    MessageBox.error(e.responseText);
                  },
                  // });
                });
                // oTable.removeSelections(); // Reset table selections
                // that.byId("subject").setValue(""); // Clear TextArea
                // oRichTextEditor.setValue(""); // Clear RichTextEditor
                // // oRadioGroup.setSelectedIndex(-1); // Deselect RadioButtonGroup
                // oDateRange.setValue(""); // Clear DateRangeSelection
              }.bind(that),
              error: function (error) {
                BusyIndicator.hide();
                MessageBox.error(error.responseText);
              },
            });
          }.bind(that),
          error: function (error) {
            BusyIndicator.hide();
            MessageBox.error(error.responseText);
          },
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
          DURATION: sScheduleDuration,
        };
        var that = this;
        $.ajax({
          url: that.URL + "/putNonOpStatementTriggerCron",
          method: "PUT",
          headers: {
            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
          },
          contentType: "application/json",
          data: JSON.stringify(payload),
          success: function (response) {
            // MessageBox.success("Schedule Duration Updated Successfully");
          }.bind(that),
          error: function (error) {
            MessageBox.error(error);
          },
        });
      },

      updateNonOpStatementTrigger: function () {
        var sSubject = this.byId("subjectNOPS").getValue();
        // var oRichTextEditor = this.byId("myRTENOPS");
        // var sMailBodyHtml = oRichTextEditor.getValue();
        var mailbodynonop = this.oQuillNOPS.root.innerHTML;
        var payload = {
          SUBJECT: sSubject,
          MAIL_BODY: mailbodynonop,
        };
        // console.log("payload", payload);
        var that = this;
        // Make the AJAX POST request
        $.ajax({
          url:
            that.URL + "/putNonOpStatementTrigger?NON_OPERATED_STATEMENT_TRIGGER_ID=3",
          method: "PUT",
          headers: {
            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
          },
          contentType: "application/json",
          data: JSON.stringify(payload),
          success: function (response) {
            MessageBox.success(response.response);
            that.postNonOpStatementTrigger(sSubject, mailbodynonop);
          }.bind(that),
          error: function (error) {
            MessageBox.error(error.responseText);
          },
        });
      },
      postNonOpStatementTrigger: function (sSubject, mailbodynonop) {
        var oRadioGroup = this.byId("radioButtonGroupIdNOPS");
        var sScheduleDuration = oRadioGroup.getSelectedButton().getText();
        var payload = [
          {
            SUBJECT: sSubject,
            MAIL_BODY: mailbodynonop,
            DURATION: sScheduleDuration,
            MODIFIED_BY: this.globalModel.userinfoo,
          },
        ];
        var that = this;
        $.ajax({
          url: that.URL + "/postNonOpStatementTrigger",
          method: "POST",
          headers: {
            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
          },
          contentType: "application/json",
          data: JSON.stringify(payload),
          success: function (response) {
            that.getNonOpStatementTrigger();
          }.bind(that),
          error: function (error) {
            MessageBox.error(error);
          },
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
            type: "GET",
            headers: {
              auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
            },
            dataType: "json",
            async: false,
            contentType: "application/json",
            success: function (data) {
              data.data.map((element) => {
                if (element.PROCESSING_MONTH) {
                  var date = element.PROCESSING_MONTH.toString();
                  var dataArray = date.split("-");
                  var format = dataArray[0] + "/" + dataArray[1];
                  element.PROCESSING_MONTH = format.toString();
                }
              });

              // Set the response data to a model for binding
              var oModelGetmonthlyprocessscheduler = new JSONModel(data);
              that.getView().setModel(oModelGetmonthlyprocessscheduler, "oModelGetmonthlyprocessscheduler");

              if (data.data.length != 0) {
                that.Interval = data.data[0].SCHEDULED_INTERVAL;
                var startRecord = that.CurrentPage + 1;
                //    var endRecord = that.CurrentPage + 100;
                var count = that.byId("monthlyprocessTable").getBinding("rows").getLength();
                var endRecord = that.CurrentPage + count;
                //   that.getModel("oView").setProperty("/currentRange", "Showing: " + startRecord + " to " + endRecord);
                that.getView().setModel(
                  new JSONModel({
                    currentRange:
                      "Showing: " + startRecord + " to " + endRecord,
                  }),
                  "oView"
                );
              }
              if (data.data.length < 100) {
                that.getView().byId("idBtnNextFetch").setEnabled(false);
              } else {
                that.getView().byId("idBtnNextFetch").setEnabled(true);
              }
            },
            error: function (e) {
              console.log("error: " + e);
            },
          });
        });
      },

      onRadioIntervalSelect: function (oEvent) {
        let that = this;
        var oSelectedItem = this.getView()
          .byId("intervalradio")
          .getSelectedIndex();
        let every = that.onEvery;
        if (oSelectedItem == 0) {
          that.monthlyinterval = "None";
        } else if (oSelectedItem == 1) {
          that.monthlyinterval = "MONTHLY";
        } else if (oSelectedItem == 2) {
          that.monthlyinterval = "QUARTERLY";
        }
      },

      onPressDeleteSchedule: function () {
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
            type: "GET",
            headers: {
              auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
            },
            dataType: "json",
            async: false,
            contentType: "application/json",
            success: function (data) {
              MessageBox.success("Data deleted successfully");
              // Set the response data to a model for binding
              let output = [];
              var oModelGetmonthlyprocessscheduler = new JSONModel(output);
              that.getView().setModel(oModelGetmonthlyprocessscheduler, "oModelGetmonthlyprocessscheduler");
            },
            error: function (e) {
              console.log("error: " + e);
            },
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
          url: that.URL + `/getmonproschedulerinput/${that.CurrentPage}`,
          dataType: "json",
          async: false,
          success: function (data) {
            BusyIndicator.hide();
            data.data.map((element) => {
              if (element.PROCESSING_MONTH) {
                var date = element.PROCESSING_MONTH.toString();
                var dataArray = date.split("-");
                var format = dataArray[0] + "/" + dataArray[1];
                element.PROCESSING_MONTH = format.toString();
              }
            });
            if (data.data.length != 0) {
              that.Interval = data.data[0].SCHEDULED_INTERVAL;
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
            var count = that.byId("monthlyprocessTable").getBinding("rows").getLength();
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
          url:
            that.URL + `/getStatementLogsItem?PROCESS_ID=${processid}&HEADER_ID=${headerid}`,
          type: "GET",
          headers: {
            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
          },
          dataType: "json",
          success: function (data) {
            // Create a model for the equity group list and set it to the view.
            var oModelProcessDetail = new JSONModel(data);
            oModelProcessDetail.setSizeLimit(500);
            that.getView().setModel(oModelProcessDetail, "oModelProcessDetail");
          },
          error: function (e) {},
        });

        // Check if the fragment for the equity group view is not loaded.
        if (!that.pErrorLogPopover) {
          that.pErrorLogPopover = Fragment.load({
            // Load the fragment asynchronously.
            id: oView.getId(),
            name: "payoutdev.view.process_detail",
            controller: that,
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

      onStatmentCancel: function () {
        // Destroy the view summary fragment
        this.byId("processdetail").destroy();
        this.pErrorLogPopover = undefined;
      },

      onPressExport: function () {
        // Get the data from the model oModelnonopDisplay
        // var oModel = this.getView().getModel("oModelGetOperatedStatementTrigger");
        // var aData = oModel.getProperty("/");
        // Expand the tree table to ensure all data is visible
        var oTable = this.byId("operatedexport");

        var oBinding = oTable.getBinding();

        // Extract all data from the binding
        var aData = oBinding.getContexts().map(function (oContext) {
          return oContext.getObject();
        });

        // Map and prepare data for export
        var newData = aData.map((r) => ({
          Payout_ID: r.PAYOUT_ID,
          Process_Month: r.PROCESS_MONTH,
          Partner_ID: r.PARTNER_ID,
          Partner_Mail: r.PARTNER_MAIL,
          Status: r.STATUS,
          Trigger_At: r.TRIGGER_DATE,
        }));

        // Create a JSON model with the retrieved data
        var aDataModel = new sap.ui.model.json.JSONModel(newData);
        this.getView().setModel(aDataModel, "myData");

        // Get the data from the model
        var myDataModel = this.getView().getModel("myData");
        var myResultsArray = myDataModel.getProperty("/");

        // Prompt user to confirm download
        sap.m.MessageBox.show(
          "Do you want to download the data?",
          sap.m.MessageBox.Icon.QUESTION,
          "Confirmation",
          [sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
          function (oAction) {
            // If user confirms, export data to Excel
            if (oAction === sap.m.MessageBox.Action.YES) {
              var workBook = XLSX.utils.book_new();
              var workSheet = XLSX.utils.json_to_sheet(myResultsArray);

              XLSX.utils.book_append_sheet(
                workBook,
                workSheet,
                "Operated Statement Logs"
              );
              var sFilename = "Operated Statement Logs.xlsx";
              XLSX.writeFile(workBook, sFilename);
            }
          }
        );
      },

      /**
       * Collapses all nodes in the tree table.
       *
       * @function
       * @private
       */
      onCollapseAll: function () {
        // Retrieve the tree table component by its ID
        var oTreeTable = this.byId("operatedexport");

        // Collapse all nodes in the tree table
        oTreeTable.collapseAll();
      },

      /**
       * Expands the tree table to the first level.
       *
       * @function
       * @private
       */
      onExpandFirstLevel: function () {
        // Retrieve the tree table component by its ID
        var oTreeTable = this.byId("operatedexport");

        // Expand the tree table to the first level
        oTreeTable.expandToLevel(1);
      },

      onOpenPDF: function (oEvent) {
        var oContext = oEvent
          .getSource()
          .getBindingContext("oModelGetOperatedStatementTrigger");

        // Get the path of the current context
        var sPath = oContext.getPath();

        // Retrieve the necessary data from the parent contexts
        var oModel = oContext.getModel();

        // // Extract PAYOUT_ID from the parent PAYOUT object (remove /PAYOUT/0)
        // var sParentPath = sPath.split("/IETM/0")[0];
        // console.log("sParentPath", sPath);

        // Remove the last /PAYOUT/0 segment from the path
        var sParentPath = sPath.replace(/\/PAYOUT\/0$/, "");
        // console.log("sParentPath", sParentPath);

        var DOCUMENT = oModel.getProperty(sParentPath + "/DOCUMENT");

        // console.log("DOCUMENT", DOCUMENT);
        // DOCUMENT = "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bQplbmRvYmoKeHJlZgowIDI0CjAwMDAwMDAwMDAgNjU1MzUgZiAKMDAwMDAwMzc2NyAwMDAwMCBuIAowMDAwMDAzODM4IDAwMDAwIG4gCjAwMDAwMDM3MDUgMDAwMDAgbiAKMDAwMDAwMzY4NCAwMDAwMCBuIAowMDAwMDAwNDMwIDAwMDAwIG4gCjAwMDAwMDAzMDUgMDAwMDAgbiAKMDAwMDAwMDE5NSAwMDAwMCBuIAowMDAwMDAzNDg0IDAwMDAwIG4gCjAwMDAwMjAzMzUgMDAwMDAgbiAKMDAwMDAwMDAxNSAwMDAwMCBuIAowMDAwMDAwMDk1IDAwMDAwIG4gCjAwMDAwMDM1ODEgMDAwMDAgbiAKMDAwMDAwMTkyOCAwMDAwMCBuIAowMDAwMDAxODI3IDAwMDAwIG4gCjAwMDAwMDE3MTQgMDAwMDAgbiAKMDAwMDAwMjU4MiAwMDAwMCBuIAowMDAwMDAyNDgxIDAwMDAwIG4gCjAwMDAwMDIzNjggMDAwMDAgbiAKMDAwMDAwMzQwOCAwMDAwMCBuIAowMDAwMDAzMzIyIDAwMDAwIG4gCjAwMDAwMDMzNDcgMDAwMDAgbiAKMDAwMDAwMzM3MiAwMDAwMCBuIAowMDAwMDAzODg1IDAwMDAwIG4gCnRyYWlsZXIKPDwKL1NpemUgMjQKL1Jvb3QgMyAwIFIKL0luZm8gMTkgMCBSCi9JRCBbPDczZjQwZDZlNmI4NTNhNzBkZmM4MDBhZTM0ZTcyNDIzPiA8NzNmNDBkNmU2Yjg1M2E3MGRmYzgwMGFlMzRlNzI0MjM+XQo+PgpzdGFydHhyZWYKMzUxMDkKJSVFT0YK";
        
        // Sample Base64 String (Replace with your actual Base64 data)
        // var base64Data = `data:application/pdf;base64, ${DOCUMENT}`;
        // console.log("base64Data", base64Data);

        // Convert Base64 to Blob
        function base64ToBlob(base64, mimeType) {
          var byteCharacters = atob(base64); // Remove prefix
          var byteArrays = [];
          for (var i = 0; i < byteCharacters.length; i += 512) {
            var slice = byteCharacters.slice(i, i + 512);
            var byteNumbers = new Array(slice.length);
            for (var j = 0; j < slice.length; j++) {
              byteNumbers[j] = slice.charCodeAt(j);
            }
            byteArrays.push(new Uint8Array(byteNumbers));
          }
          return new Blob(byteArrays, { type: mimeType });
        }

        // Convert Base64 to PDF Blob
        var pdfBlob = base64ToBlob(DOCUMENT, "application/pdf");
        // console.log("pdfBlob", pdfBlob);
        
        // Create Object URL
        var pdfUrl = URL.createObjectURL(pdfBlob);
        // console.log("pdfUrl", pdfUrl);
        
        // Create PDF Viewer
        if (!this._ViewDocument) {
          this._ViewDocument = sap.ui.xmlfragment(
            "payoutdev.fragments.docuView",
            this
          );
          this.getView().addDependent(this._ViewDocument);
          this._ViewDocument.open();
          var screenWidth = window.innerWidth || document.documentElement.clientWidth || document.body.clientWidth;
          var screenHeight = window.innerHeight || document.documentElement.clientHeight || document.body.clientHeight;

          var oHtml = sap.ui.getCore().byId("idFrame");
          oHtml.setContent("<iframe src='" + pdfUrl + "' height='" + (screenHeight - 20) + "' width='" + (screenWidth - 20) + "' style='background: #eff1f2;'></iframe>");
                        
        //   oHtml.setContent("<iframe src='" + pdfUrl + "' style='height: 100%; width: 100%;'></iframe>");
        } else {
          this._ViewDocument.open();
          var screenWidth = window.innerWidth || document.documentElement.clientWidth || document.body.clientWidth;
          var screenHeight = window.innerHeight || document.documentElement.clientHeight || document.body.clientHeight;

          var oHtml = sap.ui.getCore().byId("idFrame");
          oHtml.setContent("<iframe src='" + pdfUrl + "' height='" + (screenHeight - 20) + "' width='" + (screenWidth - 20) + "' style='background: #eff1f2;'></iframe>");
                        
        //   oHtml.setContent("<iframe src='" + pdfUrl + "' style='height: 100%; width: 100%;'></iframe>");
        }
      },
      onViewCancelPress: function(){
        this._ViewDocument.close();
    },

    onCheckDPAgentStatus: function(){
      let that = this;
      // Show Busy Indicator during the AJAX request
      BusyIndicator.show(0);

      // Use setTimeout to simulate asynchronous behavior (for demonstration purposes)
      setTimeout(function () {
        // Hide Busy Indicator after the delay
        BusyIndicator.hide();
        jQuery.ajax({
          type: "GET",
          headers: {
            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
          },
          contentType: "application/json",
          url: that.URL + `/dpagentstatus`,
          dataType: "json",
          async: false,
          success: function (data) {
            BusyIndicator.hide();
            if (data.data[0].STATUS == "ERROR") {
              MessageBox.error("Unable to connect remote source")
            } else {
              MessageBox.success("DP Agent is currently running")
            }
          },
          error: function (e) {
            BusyIndicator.hide();
            console.log("error: " + e);
          },
        });
      });
    },
    });
  }
);
