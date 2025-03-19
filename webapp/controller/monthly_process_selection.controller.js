sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/core/BusyIndicator",
    "sap/ui/core/library",
    "sap/m/Dialog",
    "sap/m/Button",
    "sap/m/library",
    "sap/m/Text",
    "sap/ui/core/Fragment",
    "sap/f/library",
    "payoutdev/model/formatter",
  ],
  function (
    Controller,
    JSONModel,
    MessageToast,
    MessageBox,
    Filter,
    FilterOperator,
    BusyIndicator,
    coreLibrary,
    Dialog,
    Button,
    mobileLibrary,
    Text,
    Fragment,
    fioriLibrary,
    formatter
  ) {
    "use strict";
    // shortcut for sap.m.ButtonType
    var ButtonType = mobileLibrary.ButtonType;

    // shortcut for sap.m.DialogType
    var DialogType = mobileLibrary.DialogType;

    // shortcut for sap.ui.core.ValueState
    var ValueState = coreLibrary.ValueState;
    return Controller.extend("payoutdev.controller.monthly_process_selection", {
      formatter: formatter,
      /**
       * Initializes the controller.
       *
       * @function
       * @public
       */
      onInit: function () {
        // this.oRouter = sap.ui.core.UIComponent.getRouterFor(this).getRoute("RouteMonthlyProcessSelection");
        // this.oRouter.attachMatched(this.onRouteMatched, this);

        // Get the current date
        this.CurrentPage = 0;
        this.PageSize = 100; // Assuming each page contains 100 records
        this.getView().setModel(
          new JSONModel({
            currentRange: "Showing 1",
          }),
          "oView"
        );
        this.oOwnerComponent = this.getOwnerComponent();
        this.oRouter = this.oOwnerComponent.getRouter();
        // this.oRouter.attachRouteMatched(this.onRouteMatched, this);
        var currentDate = new Date();

        // Get the month and year
        var currentMonth = currentDate.getMonth() + 1; // Since getMonth() returns 0-11
        var currentYear = currentDate.getFullYear();

        // Format the month and year as "MM/YYYY"
        this.formattedDate =
          currentMonth.toString().padStart(2, "0") + "-" + currentYear;
        var formattedMonth =
          currentYear + "-" + currentMonth.toString().padStart(2, "0");

        // Set the formatted date to the Text control
        this.getView().byId("idAccounting").setValue(this.formattedDate);

        // Initialize wizard related variables
        this._oWizard = this.byId("CreateProductWizard");
        this._iSelectedStepIndex = 0;
        this._oSelectedStep =
          this._oWizard.getSteps()[this._iSelectedStepIndex];

        var that = this;
        that.globalModel = that.getOwnerComponent().getModel("globalModel");
        var oModel = new JSONModel(that.globalModel);
        oModel.setSizeLimit(500);
        that.getView().setModel(oModel, "oModel");
        that.URL = that.globalModel.URL;
        //  that.onMonthlyDisplay();
        // that.onPayoutIDGet();
        //that.onCompanyCodeGet();

        // var that = this;
        var accountingdate = that.getView().byId("idAccounting").getValue();
        // let userinfo = that.globalModel.userinfoo;
        // AJAX request to retrieve post-pay display data
        //         BusyIndicator.show(0);
        // setTimeout(function () {
        //     BusyIndicator.hide();
        //         jQuery.ajax({
        //             type: "GET",
        //             headers: {
        //                 auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
        //             },
        //             contentType: "application/json",
        //             url: that.URL + "/postpaydisplaynew/" + accountingdate + "?BEGIN_DATE=" + formattedMonth,
        //             dataType: "json",
        //             async: false,
        //             success: function (data) {
        //                 // Hide the busy indicator
        //               //  BusyIndicator.hide();
        //                 data.data.forEach(element => {
        //                     if (element.BEGIN_DATE) {
        //                         var date = element.BEGIN_DATE.toString();
        //                         var dataArray = date.split('-');
        //                         var format = dataArray[1] + '-' + dataArray[2] + '-' + dataArray[0];
        //                         element.BEGIN_DATE_FORMAT = format.toString();
        //                     } else {
        //                         element.BEGIN_DATE_FORMAT = '';
        //                     }
        //                     if (element.END_DATE) {
        //                         var date = element.END_DATE.toString();
        //                         var dataArray = date.split('-');
        //                         var format = dataArray[1] + '-' + dataArray[2] + '-' + dataArray[0];
        //                         element.END_DATE_FORMAT = format.toString();
        //                     } else {
        //                         element.END_DATE_FORMAT = '';
        //                     }
        //                 });
        //                 const checkedTrueData = data.data.filter(item => item.CHECKED === true);
        //                 var oModelPayoutMonth = new JSONModel(checkedTrueData);
        //                 oModelPayoutMonth.setSizeLimit(500);
        //                 that.getView().setModel(oModelPayoutMonth, "oModelPayoutMonth");
        //                 // Format the month and year as "MM/YYYY"
        //                 that.formattedDate = currentMonth.toString().padStart(2, '0') + '/' + currentYear;
        //          // Set the formatted date to the Text control
        //          that.getView().byId("idAccounting").setValue(that.formattedDate + "-" + that.formattedDate);
        //                // that.onExpandFirstLevelDetails();
        //             },
        //             error: function(e){
        //                 // Hide the busy indicator
        //               //  BusyIndicator.hide();
        //                 console.log("error", e);
        //             }
        //         });
        //     });

        BusyIndicator.show(0);
        setTimeout(function () {
          BusyIndicator.hide();
          // AJAX call to fetch data for monthly display
          jQuery.ajax({
            type: "GET",
            headers: {
              auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
            },
            contentType: "application/json",
            url: that.URL + "/processfilternew",
            dataType: "json",
            async: false,
            success: function (data) {
              //console.log("data", data.comp_code);
              var oModelGetCompanyCode = new JSONModel(data.comp_code);
              oModelGetCompanyCode.setSizeLimit(500);
              that
                .getView()
                .setModel(oModelGetCompanyCode, "oModelGetCompanyCode");
              // Hide the busy indicator
              //  BusyIndicator.hide();
              let rdate = data.process.filter((item) =>
                item.PROCESS_ID.startsWith("1")
              );
              // Increment the numeric part of the "R-" data by 1
              if (rdate.length != 0) {
                // Extract the numeric part and find the maximum
                const maxRProcessId = Math.max(
                  ...rdate.map((item) =>
                    parseInt(item.PROCESS_ID.replace("", ""), 10)
                  )
                );
                // Increment the max value by 1
                const newRProcessId = `${maxRProcessId + 1}`;
                //   that.globalModel.RecalAuto = newRProcessId
                that.byId("idprocessID").setValue(newRProcessId);
              } else {
                //   console.log("No R- prefixed PROCESS_ID found.");
                that.byId("idprocessID").setValue(`100000`);
              }
              // Check if data is empty
              // if (data.process.length === 0) {
              //     data.process.filter(item => item.PROCESS_ID.startsWith("10"))
              //     // If data is empty, set the highest process ID to a default value
              //     let highestnum = "100000"
              //     var oModelProcessMax = new JSONModel({ "MaxID": highestnum });
              //     that.getView().setModel(oModelProcessMax, "oModelProcessMax");
              // } else {
              //     // If data is not empty, find the highest process ID and increment it by 1
              //     // let highest = data.data.reduce((max, shot) => {
              //     //     return shot.PROCESS_ID >= max.PROCESS_ID ? shot : max;
              //     // });
              //     let highestValue = Number(data.process.sort((a, b) => b.PROCESS_ID - a.PROCESS_ID)[0].PROCESS_ID);
              //     let highestnum = String(highestValue + 1).padStart(6, '0');

              //     var oModelProcessMax = new JSONModel({ "MaxID": highestnum });
              //     that.getView().setModel(oModelProcessMax, "oModelProcessMax");
              // }
            },
            error: function (e) {
              console.log("error" + e);
            },
          });
        });
        //    BusyIndicator.show(0);
        // AJAX request to retrieve payout filter display data
        // jQuery.ajax({
        //     type: "GET",
        //     headers: {
        //         auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
        //     },
        //     contentType: "application/json",
        //     url: that.URL + "/payoutfilterdisplay",
        //     dataType: "json",
        //     success: function (data) {
        //         console.log("data", data);
        //      //   BusyIndicator.hide();
        //         var oModelGetCompanyCode = new JSONModel(data.COMPANY_CODE);
        //         oModelGetCompanyCode.setSizeLimit(500);
        //         that.getView().setModel(oModelGetCompanyCode, "oModelGetCompanyCode");
        //     },
        //     error: function(e){
        //        // BusyIndicator.hide();
        //         console.log("error", e);
        //     }
        // });
      },

      onSaveProcess: function () {
        let that = this;
        var aItems = this.getView().getModel("oModelFinalRecap").getData().data; // Assuming the array is under 'items'

        const payload = aItems.map((item) => ({
          COMPANY_CODE: item.COMPANY_CODE,
          PAYOUT_ID: item.PAYOUT_ID,
          PERIOD: item.PERIOD,
          PAYOUT_CURRENT_BALANCE: parseFloat(
            item.PAYOUT_CURRENT_BALANCE.replace("$ ", "").replace(/,/g, "")
          ), // removes dollar sign and commas, then converts to number
          EXPENSE_VENTURE: item.EXPENSE_VENTURE,
          REVENUE_VENTURE: item.REVENUE_VENTURE,
          PAYOUT_BEGINING_BALANCE: parseFloat(
            item.PAYOUT_BEGINING_BALANCE.replace("$ ", "").replace(/,/g, "")
          ),
          ADJUSTMENT_BALANCE: parseFloat(
            item.ADJUSTMENT_BALANCE.replace("$ ", "").replace(/,/g, "")
          ),
          REVENUE: parseFloat(item.REVENUE.replace("$ ", "").replace(/,/g, "")),
          ADJUSTMENT_BALACNE_DATE: item.ADJUSTMENT_BALACNE_DATE || "NULL",
          GROSS_PRE_PENALTY_SUB_TOTAL: parseFloat(item.GROSS_PRE_PENALTY_SUB_TOTAL.replace("$ ", "").replace(/,/g, ""),
            // item.GROSS_PRE_PENALTY_SUB_TOTAL && item.GROSS_PRE_PENALTY_SUB_TOTAL !== '$ NaN'
            //     ? item.GROSS_PRE_PENALTY_SUB_TOTAL.replace("$ ", "").replace(/,/g, "")
            //     : '0'
        ),
        
          
          PENALTY_TOTAL: parseFloat(
            item.PENALTY_TOTAL.replace("$ ", "").replace(/,/g, "")
          ),
          "EXPENSE+PENALTY": parseFloat(item["EXPENSE+PENALTY"].replace("$ ", "").replace(/,/g, ""),
    // item["EXPENSE+PENALTY"] && item["EXPENSE+PENALTY"] !== '$ NaN'
    //     ? item["EXPENSE+PENALTY"].replace("$ ", "").replace(/,/g, "")
    //     : '0'
),
        }));
        let payoutIds = payload.map(item => item.PAYOUT_ID).join(", ");
let periods = payload.map(item => item.PERIOD).join(", ");
        
        let savemonthlyprocessauditlogs= [{
            "CREATED_BY":that.globalModel.userinfoo,
        "REQUEST_MODE":"NEW",
        "DESCRIPTION":`Monthly Process and Final Recap details have been saved for Payout ID ${payoutIds} and period ${periods} from Manual`,
        "OLD_VALUE":"N/A",
        "NEW_VALUE": `${payoutIds} for ${periods}`
        }
        ]

        // Show confirmation message box for saving data
        sap.m.MessageBox.show(
          "Do you want to save the data?",
          sap.m.MessageBox.Icon.QUESTION,
          "Confirmation",
          [sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
          function (oAction) {
            if (oAction === sap.m.MessageBox.Action.YES) {
              // Perform AJAX request to save the data
              BusyIndicator.show(0);
              $.ajax({
                url: that.URL + `/monthlyprocesssave?MONTHLY_PROCESS_SAVED_BY=${that.globalModel.userinfoo}`,
                type: "POST",
                headers: {
                  auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                },
                data: JSON.stringify(payload),
                contentType: "application/json; charset=utf-8",
                success: function (data) {
                  //  console.log("data", data);
                  BusyIndicator.hide();
                  // Show success message
                  MessageBox.success("Items Saved!!");
                  // Discard wizard progress and reset UI
                  that._oWizard.discardProgress(that._oWizard.getSteps()[0]);
                  that.byId("idAccounting").setEditable(true);
                  // that.getView().byId("inquiry").setVisible(false);
                  that.getView().byId("saveprocess").setVisible(false);
                  that.getView().byId("next").setVisible(false);
                  that.byId("noitems").setText("");
                  that.onInit();
                  that.byId("notepayout").setVisible(true);
                  var sNextLayout = "OneColumn";
                  // that.getOwnerComponent().getRouter().navTo("master", { layout: sNextLayout });
                  // Reset models
                  let data1 = [];
                  var oModelPayoutMonth = new JSONModel(data1);
                  that
                    .getView()
                    .setModel(oModelPayoutMonth, "oModelPayoutMonth");
                  var oModelGetTableData = new JSONModel(data1);
                  that
                    .getView()
                    .setModel(oModelGetTableData, "oModelGetTableData");
                  var oModelRunACDOCAGet = new JSONModel(data1);
                  that
                    .getView()
                    .setModel(oModelRunACDOCAGet, "oModelRunACDOCAGet");
                  var oModelFinalRecap = new JSONModel(data1);
                  that.getView().setModel(oModelFinalRecap, "oModelFinalRecap");
                  var oModelSelectTableData = new JSONModel(data1);
                  that
                    .getView()
                    .setModel(oModelSelectTableData, "oModelSelectTableData");

                  $.ajax({
                  url: that.URL + "/postAuditLogs",
                  type: 'POST',
                  headers: {
                      auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                  },
                  contentType: 'application/json; charset=utf-8',
                  dataType: 'json',
                  data: JSON.stringify(savemonthlyprocessauditlogs),
                  success: function (response) {
                    //  console.log("response", response);

                  },
                  error: function (e) {
                      // console.log("e", e);
                      console.log("e.res", e.responseText);
                  }
                  });
                },
                error: function (e) {
                  BusyIndicator.hide();
                  // console.log("error: " + e);
                  MessageBox.error(e.responseText)
                },
              });
            }
          }
        );
      },

      /**
       * Handles the navigation change event of the wizard.
       *
       * @function
       * @private
       * @param {sap.ui.base.Event} oEvent - The event object
       */
      handleNavigationChange: function (oEvent) {
        // Get the selected step and its index
        this._oSelectedStep = oEvent.getParameter("step");
        this._iSelectedStepIndex = this._oWizard
          .getSteps()
          .indexOf(this._oSelectedStep);
        // Perform any additional actions as needed
        // For example, you may want to handle buttons visibility based on the selected step
        // this.handleButtonsVisibility();
      },

      /**
       * Navigates to the specified step number in the wizard.
       *
       * @function
       * @private
       * @param {number} iStepNumber - The step number to navigate to
       */
      _handleNavigationToStep: function (iStepNumber) {
        // Retrieve the step object using the step number and navigate to it
        this._oWizard.goToStep(this._oWizard.getSteps()[iStepNumber], true);
      },

      /**
       * Handles the opening of a message box with specified message and type.
       *
       * @function
       * @private
       * @param {string} sMessage - The message to display in the message box
       * @param {string} sMessageBoxType - The type of message box (e.g., "information", "warning", "error", "success")
       */
      _handleMessageBoxOpen: function (sMessage, sMessageBoxType) {
        var that = this;
        MessageBox[sMessageBoxType](sMessage, {
          actions: [MessageBox.Action.YES, MessageBox.Action.NO],
          onClose: function (oAction) {
            // Perform actions based on user's choice
            if (oAction === MessageBox.Action.YES) {
              // Discard wizard progress
              this._oWizard.discardProgress(this._oWizard.getSteps()[0]);
              // Make adjustments to UI elements
              this.byId("idAccounting").setEditable(true);
              // this.getView().byId("inquiry").setVisible(false);
              this.getView().byId("finish").setVisible(false);
              this.getView().byId("saveprocess").setVisible(false);
              this.getView().byId("next").setVisible(false);
              this.byId("noitems").setText("");
              that.byId("notepayout").setVisible(true);
              // Reset global model data
              // this.globalModel.processId = "";
              // Reinitialize the controller
              this.onInit();
              var oNextUIState = "OneColumn";
          this.getOwnerComponent().getRouter().navTo("RouteMonthlyProcessSelection", { layout: oNextUIState });
              // Clear and reset models
              let data = [];
              var oModelGetTableData = new JSONModel(data);
              this.getView().setModel(oModelGetTableData, "oModelGetTableData");
              var oModelRunACDOCAGet = new JSONModel(data);
              this.getView().setModel(oModelRunACDOCAGet, "oModelRunACDOCAGet");
              var oModelFinalRecap = new JSONModel(data);
              this.getView().setModel(oModelFinalRecap, "oModelFinalRecap");
              var oModelSelectTableData = new JSONModel(data);
              this.getView().setModel(
                oModelSelectTableData,
                "oModelSelectTableData"
              );
              var oModelPayoutMonth = new JSONModel(data);
              this.getView().setModel(oModelPayoutMonth, "oModelPayoutMonth");
              //         var sNextLayout = 'OneColumn';
              // that.getOwnerComponent().getRouter().navTo("master", { layout: sNextLayout });
            }
          }.bind(this),
        });
      },

      /**
       * Handles the press event when a cell is clicked in the table.
       *
       * @function
       * @private
       * @param {sap.ui.base.Event} oEvent - The event object
       */
      onpresscellclick: function (oEvent) {
        this.byId("noitems").setText(
          "Number of Selected items: " +
            oEvent.getSource().getSelectedIndices().length
        );
        // Check if any row is selected
        if (oEvent.getSource().getSelectedIndices().length === 0) {
          // If no row is selected, hide the "Next" button
          this.getView().byId("next").setVisible(false);
        } else {
          // If at least one row is selected, show the "Next" button
          this.getView().byId("next").setVisible(true);
        }

        // Example code to retrieve selected data from the table
        // var oTable = this.byId("idProcessTablePayout");
        // var aItems = oTable.getSelectedIndices();
        // let getata = [];
        // for (var i = 0; i < aItems.length; i++) {
        //     var oTableContext = oTable.getContextByIndex(aItems[i]).getProperty();
        //     var payoutids = oTableContext.PAYOUT_ID;
        //     getata.push({'PAYOUT_ID': payoutids});
        // }

        // console.log("getata", getata);
      },

      /**
       * Expands the first level details in the tree table.
       *
       * @function
       * @private
       */
      onExpandFirstLevelDetails: function () {
        // Get the reference to the tree table
        var oTreeTable = this.byId("idProcessTablePayout");
        // Expand the tree table to the first level
        oTreeTable.expandToLevel(1);
      },

      /**
       * Collapses all details in the tree table.
       *
       * @function
       * @private
       */
      onCollapseAllDetails: function () {
        // Get the reference to the tree table
        var oTreeTable = this.byId("idProcessTablePayout");
        // Collapse all details in the tree table
        oTreeTable.collapseAll();
      },

      /**
       * Handles the click event of the "Next" button in the dialog.
       *
       * @function
       * @private
       */
      onDialogNextButton: function () {
        // this.getView().byId("finish").focus();
        this.getView().byId("saveprocess").focus();
        this.getView().byId("next").setEnabled(false);
        this._iSelectedStepIndex = this._oWizard
          .getSteps()
          .indexOf(this._oWizard._getCurrentStepInstance()); //this._oWizard.getSteps().indexOf(this._oSelectedStep);
        // console.log("this._iSelectedStepIndex", this._iSelectedStepIndex);
        var oNextStep = this._oWizard.getSteps()[this._iSelectedStepIndex + 1];

        if (this._oSelectedStep && !this._oSelectedStep.bLast) {
          this._oWizard.goToStep(oNextStep, true);
        } else {
          this._oWizard.nextStep();
        }
        setTimeout(() => {
          this.getView().byId("next").setEnabled(true);
        }, 1000);
        this._iSelectedStepIndex++;
        this._oSelectedStep = oNextStep;

        // Perform any additional actions as needed
        // For example, you may want to handle buttons visibility based on the selected step
        // this.handleButtonsVisibility();

        // this._iSelectedStepIndex = this._oWizard.getSteps().indexOf(this._oSelectedStep);
        // console.log("this._iSelectedStepIndex", this._iSelectedStepIndex);
        // var oNextStep = this._oWizard.getSteps()[this._iSelectedStepIndex + 1];

        // if (this._oSelectedStep && !this._oSelectedStep.bLast) {
        //     this._oWizard.goToStep(oNextStep, true);
        // } else {
        //     this._oWizard.nextStep();
        // }

        // this._iSelectedStepIndex++;
        // this._oSelectedStep = oNextStep;

        // // Perform any additional actions as needed
        // // For example, you may want to handle buttons visibility based on the selected step
        // // this.handleButtonsVisibility();
      },

      /**
       * Handles the cancellation of the wizard process by opening a warning message box.
       *
       * @function
       * @private
       */
      handleWizardCancel: function () {
        // Open a warning message box to confirm cancellation
        this._handleMessageBoxOpen(
          "Are you sure you want to cancel your report?",
          "warning"
        );
      },

      /**
       * Handles the submission of the wizard process.
       *
       * @function
       * @private
       */
      handleWizardSubmit: function () {
        var that = this;
        //     let payout = that.payout;
        //     let date = that.accountingdate
        //    let datesplit= date.split("-")
        //    let dates = datesplit[1] + datesplit[0]
        //     // Update the PROCESS_ID for each item in the final recap data
            that.finalrecap.data.forEach(element => {
                element.GROSS_PRE_PENALTY_SUB_TOTAL == 'null' ? '0' : element.GROSS_PRE_PENALTY_SUB_TOTAL
 
            });

        //     // Map the PERIOD_FORMAT to PERIOD and delete PERIOD_FORMAT property
        //     that.finalrecap.data.map((r) => { r.PERIOD = r.PERIOD_FORMAT });
        //     that.finalrecap.data.map((r) => delete r.PERIOD_FORMAT);

        //     // Prepare data for submission
        //     var datas = that.finalrecap.data;
        let data = {
          PROCESS_ID: that.getView().byId("idprocessID").getValue(),
          MONTH_YEAR: that.getView().byId("idAccounting").getValue(),
          CREATED_BY: that.globalModel.userinfoo,
          // MONPRO_ITEMS: datas
          MONPRO_HEADERS: that.finalrecap,
        };

        let savemonthlyprocessauditlogs = [
          {
            CREATED_BY: that.globalModel.userinfoo,
            REQUEST_MODE: "NEW",
            DESCRIPTION: `Monthly Process and Final Recap details have been saved for Process ID ${that.process}`,
            OLD_VALUE: "N/A",
            NEW_VALUE: that.process,
          },
        ];

        // Show confirmation message box for saving data
        sap.m.MessageBox.show(
          "Do you want to save the data?",
          sap.m.MessageBox.Icon.QUESTION,
          "Confirmation",
          [sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
          function (oAction) {
            if (oAction === sap.m.MessageBox.Action.YES) {
              // Perform AJAX request to save the data
              BusyIndicator.show(0);
              $.ajax({
                url: that.URL + "/monprohdraddnew",
                type: "POST",
                headers: {
                  auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                },
                data: JSON.stringify(data),
                contentType: "application/json; charset=utf-8",
                success: function (data) {
                  //  console.log("data", data);
                  BusyIndicator.hide();
                  // Show success message
                  MessageToast.show("Items Saved!!");
                  // Discard wizard progress and reset UI
                  that._oWizard.discardProgress(that._oWizard.getSteps()[0]);
                  that.byId("idAccounting").setEditable(true);
                  // that.getView().byId("inquiry").setVisible(false);
                  that.getView().byId("finish").setVisible(false);
                  that.getView().byId("saveprocess").setVisible(false);
                  that.getView().byId("next").setVisible(false);
                  that.byId("noitems").setText("");
                  that.onInit();
                  that.byId("notepayout").setVisible(true);
                  var sNextLayout = "OneColumn";
                  // that.getOwnerComponent().getRouter().navTo("master", { layout: sNextLayout });
                  // Reset models
                  let data1 = [];
                  var oModelGetTableData = new JSONModel(data1);
                  that
                    .getView()
                    .setModel(oModelGetTableData, "oModelGetTableData");
                  var oModelRunACDOCAGet = new JSONModel(data1);
                  that
                    .getView()
                    .setModel(oModelRunACDOCAGet, "oModelRunACDOCAGet");
                  var oModelFinalRecap = new JSONModel(data1);
                  that.getView().setModel(oModelFinalRecap, "oModelFinalRecap");
                  var oModelSelectTableData = new JSONModel(data1);
                  that
                    .getView()
                    .setModel(oModelSelectTableData, "oModelSelectTableData");
                  // Navigate to the next page
                  var oRouter = sap.ui.core.UIComponent.getRouterFor(that);
                  oRouter.navTo("RouteMonthlyProcessDisplay", {
                    layout: sNextLayout,
                  });

                  let pay = that.Payout_ids.toString();
                  let Payload = {
                    PAYOUT_ID: pay,
                    INDATE: that.resultdate,
                  };
                  //  console.log("Payload", Payload);
                  $.ajax({
                    url: that.URL + "/payoutstatement",
                    // url: that.URL + `/payoutstatement?PAYOUT_ID=${pay}&INDATE=${that.resultdate}`,
                    type: "POST",
                    headers: {
                      auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                    },
                    data: JSON.stringify(Payload),
                    contentType: "application/json; charset=utf-8",
                    dataType: "json",
                    success: function (data) {
                      // console.log("data", data);
                    },
                    error: function (e) {
                      console.log("error", e);
                    },
                  });

                  //     // jQuery.ajax({
                  //     //     type: "GET",
                  //     //     headers: {
                  //     //         auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                  //     //     },
                  //     //     contentType: "application/json",
                  //     //     url: that.URL + "/historysac",
                  //     //     dataType: "json",
                  //     //     success: function (data) {
                  //     //         console.log("data", data);
                  //     //     },
                  //     //     error: function (e) {
                  //     //         console.log("error: " + e);
                  //     //     },
                  //     // });

                  let crunpayload = that.payload;
                  $.ajax({
                    url: that.URL + "/c_run_sac",
                    type: "POST",
                    headers: {
                      auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                    },
                    data: JSON.stringify(crunpayload),
                    contentType: "application/json",
                    dataType: "json",
                    success: function (data) {
                      console.log("data", data);
                    },
                    error: function (e) {
                      console.log("error", e);
                    },
                  });

                  $.ajax({
                    url: that.URL + "/postAuditLogs",
                    type: "POST",
                    headers: {
                      auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                    },
                    contentType: "application/json; charset=utf-8",
                    dataType: "json",
                    data: JSON.stringify(savemonthlyprocessauditlogs),
                    success: function (response) {
                      //  console.log("response", response);
                    },
                    error: function (e) {
                      // console.log("e", e);
                      console.log("e.res", e.responseText);
                    },
                  });
                },
                error: function (e) {
                  BusyIndicator.hide();
                  console.log("error: " + e);
                },
              });
            }
          }
        );
      },

      /**
       * Discards the progress of the wizard by resetting the values in the steps.
       *
       * @function
       * @private
       */
      discardProgress: function () {
        // Discard progress for a specific step (replace "ProductTypeStep" with the ID of the step)
        this._oWizard.discardProgress(this.byId("ProductTypeStep"));

        // Recursive function to clear content of wizard steps
        var clearContent = function (aContent) {
          for (var i = 0; i < aContent.length; i++) {
            if (aContent[i].setValue) {
              // Clear value if it's a control with a setValue method
              aContent[i].setValue("");
            }

            if (aContent[i].getContent) {
              // If it's a container control, recursively clear its content
              clearContent(aContent[i].getContent());
            }
          }
        };

        // Clear content of all steps in the wizard
        clearContent(this._oWizard.getSteps());
      },

      // First Content //

      /**
       * Opens a new browser window with the specified URL for inquiry.
       *
       * @function
       * @private
       */
      onPressInquiry: function () {
        // Open the specified URL in a new browser window
        window.open(
          "https://sierradigitalinc.jp10.hcs.cloud.sap/sap/fpa/ui/tenants/ae599/bo/story/59E189851A0C94FFEB06A482050BAEBB",
          "_blank"
        );
      },

      // pressListItem: function (oControlEvent) {
      //     if (oControlEvent.getSource()._aSelectedPaths.length === 0) {
      //         this.getView().byId("next").setVisible(false);
      //     } else {
      //         this.getView().byId("next").setVisible(true);
      //     }
      // },

      /**
       * Handles the selection event triggered by the user.
       *
       * @param {sap.ui.base.Event} oEvent The event object
       * @function
       * @private
       */
      onSelection: function (oEvent) {
        var oTable = oEvent.getSource();
            var iSelectedIndex = oTable.getSelectedIndex();
            if (iSelectedIndex < 0) {
                return;
            }
        // Get the selected accounting period
        var accountperiod = this.accountingdate;
        // Format the accounting period
        var dataArray = accountperiod.split("-").join("");
        var format =
          dataArray[2] +
          "" +
          dataArray[3] +
          "" +
          dataArray[4] +
          "" +
          dataArray[5] +
          "" +
          dataArray[0] +
          "" +
          dataArray[1];

        // Store the reference to the current context
        var that = this;

        // Get the selected payout ID
        let payout = oTable.getContextByIndex(iSelectedIndex).getObject().PAYOUT_ID;
        let period = oTable.getContextByIndex(iSelectedIndex).getObject().PERIOD;
        // Split the input date by the hyphen
        const [month, year] = period.split("-");
        // Concatenate year and month in the desired format
        const formattedDate = `${year}${month}`;
        //const formattedDate = convertDateFormat(period);
        // Show busy indicator to indicate loading
        BusyIndicator.show(0);
        setTimeout(function () {
          // Hide busy indicator after a short delay
          BusyIndicator.hide();
          // Send AJAX request to fetch hierarchy data
          jQuery.ajax({
            type: "GET",
            headers: {
              auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
            },
            contentType: "application/json",
            url: that.URL + "/getfinalrecapitmnew?PAYOUT_ID=" + payout + "&MONTH=" + formattedDate,
            dataType: "json",
            async: false,
            success: function (data) {
              // Store fetched data in the global model
              that.globalModel.PayoutTableData = data;
              // Flatten the hierarchy and prepare for display

              if (data.data.length === 0) {
                that.byId("notefinal").setVisible(true);
                that.byId("exportfinal").setEnabled(false);
              } else {
                that.byId("notefinal").setVisible(false);
                that.byId("exportfinal").setEnabled(true);
              }

              var arr1 = [];
              that.globalModel.PayoutTableData.data.forEach((element1) => {
                element1.TREE1.forEach((element) => {
                  arr1.push(element);
                });
              });
              arr1.forEach((element1) => {
                element1.TREE2.forEach((element) => {
                  if (element.DOCUMENT_POSTING_DATE) {
                    let dateStr= element.DOCUMENT_POSTING_DATE;
                    if (dateStr.length === 6) {
                      // Format: YYYYMM
                      const year = dateStr.substring(0, 4);
                      const month = dateStr.substring(4, 6);
                      element.DOCUMENT_POSTING_DATE = `${month}/${year}`
                  } else if (dateStr.length === 8) {
                      // Format: YYYYMMDD
                      const year = dateStr.substring(0, 4);
                      const month = dateStr.substring(4, 6);
                      const day = dateStr.substring(6, 8);
                      element.DOCUMENT_POSTING_DATE = `${month}/${day}/${year}`;
                  } 
                     
                  } 
                });
              });

              // Set the model with the fetched data
              var oModelSelectTableData = new JSONModel(data);
              oModelSelectTableData.setSizeLimit(500);
              that
                .getView()
                .setModel(oModelSelectTableData, "oModelSelectTableData");

              // Expand all rows in the table
              that.ExpandAll();
            },
            error: function (e) {
              // Handle error in case of failed request
              MessageBox.error("Internal Server Error");
            },
          });
        });
      },

      /**
       * Handles the final recap process.
       * Sets visibility for 'Inquiry', 'Finish', and 'Next' buttons.
       *
       * @function
       * @private
       */
      finalrecap: function () {
        // if (this.finalrecap.data.length !== 0) {
        //     this.byId("notefinal").setVisible(true);
        //     this.byId("exportfinal").setEnabled(false);
        // } else {
        //     this.byId("notefinal").setVisible(false);
        //     this.byId("exportfinal").setEnabled(true);
        // }
        // Uncomment the following lines if you need to perform an AJAX request to fetch data

        var accountperiod = this.accountingdate;
        var dataArray = accountperiod.split("-").join("");
        var format =
          dataArray[2] +
          "" +
          dataArray[3] +
          "" +
          dataArray[4] +
          "" +
          dataArray[5] +
          "" +
          dataArray[0] +
          "" +
          dataArray[1];

        var that = this;
        BusyIndicator.show(0);
        setTimeout(function () {
          BusyIndicator.hide();
          var payout = that.payout;
          let finalvalidation = that.payload;
          //     jQuery.ajax({
          //         type: "GET",
          //         headers: {
          //             auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
          //         },
          //         contentType: "application/json",
          //         url: that.URL + "/getPayoutCurrentBalance?PAYOUT_ID=" + payout + "&ACCOUNT_MONTH=" + format,
          //         dataType: "json",
          //         async: false,
          //         success: function (data) {
          //             var oModelFinalRecap = new JSONModel(data);
          //             oModelFinalRecap.setSizeLimit(500);
          //             that.getView().setModel(oModelFinalRecap, "oModelFinalRecap");
          //             that.finalrecap = data;
          //         },
          //         error: function (e) {
          //             console.log("error: " + e);
          //         },
          //     });
          // });

          jQuery.ajax({
            type: "POST",
            headers: {
              auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
            },
            contentType: "application/json",
            // url: that.URL + "/getPayoutCurrentBalance?PAYOUT_ID=" + payout + "&ACCOUNT_MONTH=" + format,
            // url: that.URL + "/getfinalrecaphdrnew?PAYOUT_ID=" + that.Payout_ids + "&MONTH=" + that.resultdate,
            url: that.URL + `/getfinalrecaphdrnew`,
            data: JSON.stringify(finalvalidation),
            dataType: "json",
            async: false,
            success: function (data) {
              var oModelFinalRecap = new JSONModel(data);
              oModelFinalRecap.setSizeLimit(500);
              that.getView().setModel(oModelFinalRecap, "oModelFinalRecap");

              // console.log(negativeBalances);
              that.finalrecap = data.data;

              // jQuery.ajax({
              //     type: "GET",
              //     headers: {
              //         auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
              //     },
              //     contentType: "application/json",
              //     url: that.URL + "/getfinalrecappostnew",
              //     dataType: "json",
              //     async: false,
              //     success: function (data) {
                      // that.finalrecap = data;
                      if (that.finalrecap.length !== 0) {
                          that.byId("notefinal").setVisible(true);
                          that.byId("exportfinal").setEnabled(false);
                      } else {
                          that.byId("notefinal").setVisible(false);
                          that.byId("exportfinal").setEnabled(true);
                      }
                  // },
              //     error: function (e) {
              //         console.log("error: " + e);
              //     },
              // });
            },
            error: function (e) {
              console.log("error: " + e);
            },
          });
        });

        // Sets visibility for UI elements
        // this.getView().byId("inquiry").setVisible(true);
        //   let roles = that.globalModel.oUserAssignedRole;
        //   var oVisible =  that.globalModel.oUserPermissions.PROCESSES_MONTHLY_PROCESS_CREATE_STATUS;
        //   this.getView().byId("finish").setVisible(oVisible);
        let roles = that.globalModel.oUserAssignedRole;
        let supervisorroles = roles.includes("zsra_role_Payout_Supervisor");
        let analystroles = roles.includes("zsra_role_Payout_Analyst");
        var oVisible =
          that.globalModel.oUserPermissions
            .PROCESSES_MONTHLY_PROCESS_CREATE_STATUS;
        // if (oVisible == true) {
        //     this.getView().byId("finish").setVisible(oVisible);
        //     this.getView().byId("saveprocess").setVisible(false);
        // } else if (oVisible == false){
        this.getView().byId("finish").setVisible(false);
        this.getView().byId("saveprocess").setVisible(true);
        // }

        // if (supervisorroles && analystroles == true) {
        //     this.getView().byId("finish").setVisible(oVisible);
        //     this.getView().byId("saveprocess").setVisible(false);
        // } else if (supervisorroles == false && analystroles == true){
        //     this.getView().byId("finish").setVisible(false);
        //     this.getView().byId("saveprocess").setVisible(true);
        // } else if (supervisorroles == true && analystroles == false){
        //     this.getView().byId("finish").setVisible(oVisible);
        //     this.getView().byId("saveprocess").setVisible(false);
        // }
        this.getView().byId("next").setVisible(false);
      },

      /**
       * Handles the revenue recap process.
       * Fetches revenue data and sets it to the view model.
       *
       * @function
       * @private
       */
      revenuerecap: function () {
        var sNextLayout = "OneColumn";
        this.oRouter.navTo("master", { layout: sNextLayout });
        // Extract accounting date information
        var accountperiod = this.accountingdate;
        var dataArray = accountperiod.split("-").join("");
        var format =
          dataArray[2] +
          "" +
          dataArray[3] +
          "" +
          dataArray[4] +
          "" +
          dataArray[5] +
          "" +
          dataArray[0] +
          "" +
          dataArray[1];

        var that = this;
        BusyIndicator.show(0);
        setTimeout(function () {
          BusyIndicator.hide();
          var payout = that.payout;
          let revenuepayload = that.payload;
          // Fetch payout current balance
          // jQuery.ajax({
          //     type: "GET",
          //     headers: {
          //         auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
          //     },
          //     contentType: "application/json",
          //     url: that.URL + "/getPayoutCurrentBalance?PAYOUT_ID=" + payout + "&ACCOUNT_MONTH=" + format,
          //     dataType: "json",
          //     async: false,
          //     success: function (data) {
          //         var oModelFinalRecap = new JSONModel(data);
          //         oModelFinalRecap.setSizeLimit(500);
          //         that.getView().setModel(oModelFinalRecap, "oModelFinalRecap");
          //         // that.finalrecap = data;

          //         jQuery.ajax({
          //             type: "GET",
          //             headers: {
          //                 auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
          //             },
          //             contentType: "application/json",
          //             url: that.URL + "/getPayoutCurrentBalancepost",
          //             dataType: "json",
          //             async: false,
          //             success: function (data) {
          //                 that.finalrecap = data;
          //             },
          //             error: function (e) {
          //                 console.log("error: " + e);
          //             },
          //         });

          //         // jQuery.ajax({
          //         //     type: "GET",
          //         //     headers: {
          //         //         auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
          //         //     },
          //         //     contentType: "application/json",
          //         //     url: that.URL + "/prasacprocedure?PAYOUTS=" + payout,
          //         //     dataType: "json",
          //         //     async: true,
          //         //     success: function (data) {
          //         //         console.log("data", data);
          //         //     },
          //         //     error: function (e) {
          //         //         console.log("error: " + e);
          //         //     },
          //         // });

          //         // jQuery.ajax({
          //         //     type: "GET",
          //         //     headers: {
          //         //         auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
          //         //     },
          //         //     contentType: "application/json",
          //         //     url: that.URL + "/sacprocpartner?PAYOUTS=" + payout,
          //         //     dataType: "json",
          //         //     async: true,
          //         //     success: function (data) {
          //         //         console.log("data", data);
          //         //     },
          //         //     error: function (e) {
          //         //         console.log("error: " + e);
          //         //     },
          //         // });
          //     },
          //     error: function (e) {
          //         console.log("error: " + e);
          //     },
          // });

          // AJAX call to fetch revenue data
          jQuery.ajax({
            type: "POST",
            headers: {
              auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
            },
            contentType: "application/json",
            // url: that.URL + "/getRevenuecapProc?Payout_id=" + Payout_id + "&ACCT_PERIOD=" + format,
            // url: that.URL + "/getrevenuenew?PAYOUT_ID=" + that.Payout_ids + "&MONTH=" + that.resultdate,
            url: that.URL + `/getrevenuenew`,
            data: JSON.stringify(revenuepayload),
            dataType: "json",
            async: false,
            success: function (data) {
              // Set revenue data to the view model
              var oModelRunACDOCAGet = new JSONModel(data);
              oModelRunACDOCAGet.setSizeLimit(500);
              that.getView().setModel(oModelRunACDOCAGet, "oModelRunACDOCAGet");

              // Format dates in the revenue data
              data.data.forEach((element1) => {
                element1.children.forEach((element) => {
                  if (element.SALE_DT) {
                    var date = element.SALE_DT.toString();
                    var dataArray = date.split("");
                    var format =
                      dataArray[4] +
                      "" +
                      dataArray[5] +
                      "-" +
                      dataArray[6] +
                      "" +
                      dataArray[7] +
                      "-" +
                      dataArray[0] +
                      "" +
                      dataArray[1] +
                      "" +
                      dataArray[2] +
                      "" +
                      dataArray[3];
                    element.SALE_DT_FORMAT = format.toString();
                  } else {
                    element.SALE_DT_FORMAT = "";
                  }
                  if (element.ACCT_PERIOD) {
                    var date = element.ACCT_PERIOD.toString();
                    var dataArray = date.split("");
                    var format =
                      dataArray[4] +
                      "" +
                      dataArray[5] +
                      "/" +
                      dataArray[0] +
                      "" +
                      dataArray[1] +
                      "" +
                      dataArray[2] +
                      "" +
                      dataArray[3];
                    element.ACCT_PERIOD_FORMAT = format.toString();
                  } else {
                    element.ACCT_PERIOD_FORMAT = "";
                  }
                });
              });

              // Expand tree table
              // that.Expand();
            },
            error: function (e) {
              MessageBox.error("Internal Server Error");
            },
          });
        });
      },

      /**
       * Handles the expense recap process.
       * Fetches expense data, validates, and sets it to the view model.
       *
       * @function
       * @private
       */
      expenserecap: function () {
        var that = this;
        // Get the selected accounting date
        var accountingdate = that.getView().byId("idAccounting").getValue();
        // console.log("accountingdate", accountingdate);
        var date = accountingdate.toString();
        var dataArray = date.split("-");
        // console.log("dataArray", dataArray);
        let startdate = dataArray[0].split("/");

        let enddate = dataArray[1].split("/");
        let egstartdate = startdate[1] + startdate[0];
        egstartdate = egstartdate.replace(/\s/g, "");
        let egenddate = enddate[1] + enddate[0];
        egenddate = egenddate.replace(/\s/g, "");
        let startdatefromformat = startdate[0] + "-" + startdate[1];
        that.startdatefromformat = startdatefromformat;
        var startYear = parseInt(startdate[1]);
        var startMonth = parseInt(startdate[0]);
        var endYear = parseInt(enddate[1]);
        var endMonth = parseInt(enddate[0]);

        var datesInRange = [];

        for (var year = startYear; year <= endYear; year++) {
          var monthStart = year === startYear ? startMonth : 1;
          var monthEnd = year === endYear ? endMonth : 12;

          for (var month = monthStart; month <= monthEnd; month++) {
            var formattedMonth = year.toString() + ("0" + month).slice(-2); // Ensure two-digit month
            datesInRange.push("'" + formattedMonth + "'");
          }
        }

        // console.log("Selected Date Range: " + datesInRange.join(", "));
        that.multidate1 = datesInRange.join(" , ");
        that.multidate = datesInRange.join(",");

        // Get process ID and accounting date
        var processId = this.getView().byId("idprocessID").getValue();
        var accountingdate = this.byId("idAccounting").getValue();
        var dataArray = accountingdate.split("-").join("");
        var format =
          dataArray[2] +
          "" +
          dataArray[3] +
          "" +
          dataArray[4] +
          "" +
          dataArray[5] +
          "" +
          dataArray[0] +
          "" +
          dataArray[1];
        this.accountingdate = this.multidate;
        // Remove single quotes
        this.resultdate = this.multidate.replace(/'/g, "");

        this.process = processId;
        // this.globalModel.processId = processId;
        var process = this.process;

        // Get selected payout IDs
        var oTable = this.byId("idProcessTablePayout");
        var aItems = oTable.getSelectedIndices();
        let selectedProcessMonthly = [];
        let selectedBeginDate = [];
        for (var i = 0; i < aItems.length; i++) {
          var oTableContext = oTable.getContextByIndex(aItems[i]).getProperty();
          var payoutids = oTableContext.PAYOUT_ID;
          var BeginDate = oTableContext.BEGIN_DATE;
          selectedProcessMonthly.push({ PAYOUT_ID: payoutids });
          selectedBeginDate.push({ BEGIN_DATE: BeginDate });
        }

        // Prepare data object for AJAX call
        let data = {
          PROCESS_ID: this.getView().byId("idprocessID").getValue(),
          MONTH_YEAR: this.getView().byId("idAccounting").getValue(),
          MONPRO_ITEMS: selectedProcessMonthly,
        };

        var that = this;
        BusyIndicator.show(0);
        setTimeout(function () {
          BusyIndicator.hide();
          let Payout_ids = [];
          let Payout_id = [];
          selectedProcessMonthly.map((element) => {
            let payoutIds = element.PAYOUT_ID;
            Payout_ids.push(payoutIds);
            Payout_id.push("'" + payoutIds + "'");
          });
          selectedBeginDate.map((element) => {
            if (element.BEGIN_DATE) {
              let date = element.BEGIN_DATE;
              let datearray = date.split("-");
              element.BEGIN_DATE = datearray[1] + "-" + datearray[0];
            }
          });
          that.payout = Payout_id;
          that.Payout_ids = Payout_ids;
          // selectedProcessMonthly.forEach(element => {
          //     let payoutIds = element.PAYOUT.map(i => i.PAYOUT_ID);
          //     element.PAYOUTIDS = payoutIds.join(',')
          //     payout.push(element.PAYOUTIDS);
          // })

          // Set models for display
          var oModelMonthlyDisplay = new JSONModel(data);
          oModelMonthlyDisplay.setSizeLimit(500);
          that.getView().setModel(oModelMonthlyDisplay, "oModelMonthlyDisplay");

          var oModelMonthlyPayout = new JSONModel(Payout_ids);
          oModelMonthlyPayout.setSizeLimit(500);
          that.getView().setModel(oModelMonthlyPayout, "oModelMonthlyPayout");

          // jQuery.ajax({
          //     type: "GET",
          //     headers: {
          //         auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
          //     },
          //     contentType: "application/json",
          //     url: that.URL + `/egvalidation?PAYOUT_ID=${Payout_id}`,
          //     dataType: "json",
          //     async: false,
          //     success: function (data) {
          // Validate monthly process
          // console.log("Payout_ids", Payout_ids);
          // console.log("that.startdatefromformat", that.multidate);
          that.Payout_ids = Payout_ids;
          
           // Remove null values and join the array into a comma-separated string
let cleanedInp = Payout_ids.filter(item => item !== null).join(",");
// Clean up the PAYOUT_ID field
cleanedInp = cleanedInp.replace(/,+/g, ",").replace(/^,|,$/g, ""); // Remove leading or trailing commas
          let validationpayload = {
            PAYOUT_ID: cleanedInp,
            M_Y: that.startdatefromformat.trim(),
          };

          let expensepayload = {
            PAYOUT_ID: cleanedInp,
            MONTH: that.resultdate,
          };
          that.payload = expensepayload;
          jQuery.ajax({
            type: "POST",
            headers: {
              auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
            },
            contentType: "application/json",
            // url: that.URL + "/monthlyprocessvalidationnew?PAYOUT_ID=" + Payout_ids + "&M_Y=" + that.startdatefromformat,
            url: that.URL + `/monthlyprocessvalidationnew`,
            data: JSON.stringify(validationpayload),
            dataType: "json",
            async: false,
            success: function (data) {
              let insertdate={
               "MONTH": that.resultdate
              }
              jQuery.ajax({
                type: "POST",
                headers: {
                  auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                },
                contentType: "application/json",
                url: that.URL + `/insertdaterangemonpro`,
                data: JSON.stringify(insertdate),
                dataType: "json",
                async: false,
                success: function (data) {
                  // console.log("insertdate", data);
                },
                error: function (e) {
                  MessageBox.error(e.responseText);
                },
              });
              let egvalidate = {
                payoutids: [cleanedInp.toString()],
                startmon: egstartdate,
                endmon: egenddate,
              };
              BusyIndicator.show(0);
              setTimeout(function () {
                BusyIndicator.hide();
                that.carriedintrest = "";
              jQuery.ajax({
                type: "GET",
                headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                },
                contentType: "application/json",
                url: that.URL + `/provisiondisplay/?PAYOUT_ID=${cleanedInp}`,
                dataType: "json",
                async: false,
                success: function (data) {
                    let outputdata = data.data
                    
                        // let carriedintrest = outputdata[0].CARRIED_INTERST;
                        outputdata.map(ele=>{
                          if (ele.CARRIED_INTERST == 0) {
                           that.carriedintrest = 0;
                          }
                        });
                    if (that.carriedintrest === 0) {
                      BusyIndicator.show(0);
        setTimeout(function () {
          BusyIndicator.hide();
                      jQuery.ajax({
                        type: "POST",
                        headers: {
                          auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                        },
                        contentType: "application/json",
                        url: that.URL + `/egvalidationnew`,
                        data: JSON.stringify(egvalidate),
                        dataType: "json",
                        async: false,
                        success: function (data) {
                          if (data.data.length > 0) {
                            that.showGroupedTableInDialog(data);
                            that._oWizard.discardProgress(that._oWizard.getSteps()[0]);
                          } else {
                            
                            BusyIndicator.show(0);
        setTimeout(function () {
          BusyIndicator.hide();
                            // Fetch expense data
                            jQuery.ajax({
                              type: "POST",
                              headers: {
                                auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                              },
                              contentType: "application/json",
                              // url: that.URL + "/getexpensenew?PAYOUT_ID=" + Payout_ids + "&MONTH=" + that.resultdate,
                              // url: that.URL + "/getexpensenew_re?PAYOUT_ID=" + Payout_ids + "&MONTH=" + that.resultdate,
                              url: that.URL + `/getexpensenew_re`,
                              data: JSON.stringify(expensepayload),
                              dataType: "json",
                              async: false,
                              success: function (data) {
                                that.globalModel.PayoutTableData = data;
        
                                // Set model for expense data
                                var oModelGetTableData = new JSONModel(data);
                                oModelGetTableData.setSizeLimit(500);
                                that
                                  .getView()
                                  .setModel(oModelGetTableData, "oModelGetTableData");
                                that.byId("idAccounting").setEditable(false);
        
                                //  that.onExpandFirstLevel();
                              },
                              error: function (e) {
                                MessageBox.error(e.responseText);
                              },
                            });
                          });
                          }
                        },
                        error: function (e) {
                          MessageBox.error(e.responseText);
                        },
                      });
                    });
                    } else {
                      
                      BusyIndicator.show(0);
        setTimeout(function () {
          BusyIndicator.hide();
                      jQuery.ajax({
                        type: "POST",
                        headers: {
                          auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                        },
                        contentType: "application/json",
                        // url: that.URL + "/getexpensenew?PAYOUT_ID=" + Payout_ids + "&MONTH=" + that.resultdate,
                        // url: that.URL + "/getexpensenew_re?PAYOUT_ID=" + Payout_ids + "&MONTH=" + that.resultdate,
                        url: that.URL + `/getexpensenew_re`,
                        data: JSON.stringify(expensepayload),
                        dataType: "json",
                        async: false,
                        success: function (data) {
                          that.globalModel.PayoutTableData = data;
  
                          // Set model for expense data
                          var oModelGetTableData = new JSONModel(data);
                          oModelGetTableData.setSizeLimit(500);
                          that
                            .getView()
                            .setModel(oModelGetTableData, "oModelGetTableData");
                          that.byId("idAccounting").setEditable(false);
  
                          //  that.onExpandFirstLevel();
                        },
                        error: function (e) {
                          MessageBox.error(e.responseText);
                        },
                      });
                    });
                    }
                  }
                });
              });
            },

            error: function (e) {
              const errorMessage = e.responseText;
              // Parse the JSON string
              const errorObject = JSON.parse(errorMessage);

              // Extract and concatenate error messages from Processing Errors
              let deselctProcessing = "";
              if (errorObject.error["Processing Errors"]) {
                deselctProcessing =
                  errorObject.error["Processing Errors"].join("\n");
              }

              // Extract and concatenate error messages from EG Errors
              let deselctEG = "";
              if (errorObject.error["EG Errors"]) {
                deselctEG = errorObject.error["EG Errors"].join("\n");
              }

              // Extract error messages from EG Error
              const errorMessagesEG = errorObject.error["EG Errors"] || [];

              // Extract error messages from Processing Errors
              const errorMessagesMP =
                errorObject.error["Processing Errors"] || [];
              // Merge error messages into a single array
              const allErrorMessages = errorMessagesEG.concat(errorMessagesMP);

              // Join all error messages into a single string
              const errorMessageString = allErrorMessages.join("\n");

              if (!this.oWarningMessageDialog) {
                this.oWarningMessageDialog = new Dialog({
                  type: DialogType.Message,
                  title: "Warning",
                  state: ValueState.Warning,
                  content: new Text({
                    text:
                      errorMessagesMP.length +
                      " - Payout IDs removed from processing",
                  }),
                  beginButton: new Button({
                    type: ButtonType.Emphasized,
                    text: "Show Details",
                    press: function () {
                      this.oWarningMessageDialog.close();
                      sap.m.MessageBox.warning(errorMessageString, {
                        title: "Warning", // default
                        onClose: function () {
                          const errorMessages = deselctProcessing
                            .trim()
                            .split("\n");

                          const errorMessagesEG = deselctEG.trim().split("\n");
                          // Loop through each error message
                          errorMessages.forEach((errorMessage) => {
                            const regex = /Payout ID (\d+) -/;
                            const match = errorMessage.match(regex);
                            if (match && match[1]) {
                              const payoutID = match[1].trim();
                              // Assuming you have a TreeTable instance named "treeTable"
                              let oTreeTable = that.byId(
                                "idProcessTablePayout"
                              );
                              var aSelectedIndices =
                                oTreeTable.getSelectedIndices();
                              // Get the binding context of the TreeTable
                              var oBinding = oTreeTable.getBinding("rows");
                           
                              // Logic to deselect rows based on the value of a specific column
                              for (
                                var i = 0;
                                i < aSelectedIndices.length;
                                i++
                              ) {
                                var oContext = oBinding.getContextByIndex(
                                  aSelectedIndices[i]
                                );
                                var sValue = oContext.getProperty("PAYOUT_ID"); // Assuming "PAYOUT_ID" is the property you want to check

                                // Modify the condition based on your criteria
                                if (sValue === payoutID) {
                                  oTreeTable.removeSelectionInterval(
                                    aSelectedIndices[i],
                                    aSelectedIndices[i]
                                  );
                                } 
            
                              
                            }
                          }
                          });
                        },
                        // default
                        actions: sap.m.MessageBox.Action.OK, // default
                        emphasizedAction: sap.m.MessageBox.Action.OK, // default
                        initialFocus: null, // default
                        textDirection: sap.ui.core.TextDirection.Inherit, // default
                      });
                    }.bind(this),
                  }),
                });
              }

              this.oWarningMessageDialog.open();

              that._oWizard.discardProgress(that._oWizard.getSteps()[0]);
            },
          });
          //     },
          //     error:function () {
          //     },
          // });
        });

        this.byId("onChangePayoutExpense").setSelectedKey("");
        this.byId("idprocessID1").setValue(process);
        this.byId("idAccounting1").setValue(accountingdate);
        this.byId("idprocessid2").setValue(process);
        this.byId("idAccounting2").setValue(accountingdate);
        this.byId("idprocessidfinal").setValue(process);
        this.byId("idAccountingfinal").setValue(accountingdate);
        // this.getView().byId("next").setVisible(true);
      },

      showGroupedTableInDialog(data) {
        let that = this;

        // Create the table
        var table = new sap.m.Table({
          columns: [
            new sap.m.Column({
              header: new sap.m.Title({ text: "Equity Group Details" }),
            }),
          ],
        });

        // Add rows for each element in the data array
        data.data.forEach((item) => {
          table.addItem(
            new sap.m.ColumnListItem({
              cells: [
                new sap.m.Link({
                  text: item,
                  wrapping:true,
                  press: function (oEvent) {
                    // Extract Payout ID and Equity Group from the text
                    const payoutMatch = item.match(/Payout Id (\d+)/);
                    const equityMatch = item.match(/Equity Group ([\w\d]+)/);

                    const payoutID = payoutMatch ? payoutMatch[1] : null;
                    const equityGroup = equityMatch ? equityMatch[1] : null;

                    if (payoutID && equityGroup) {
                      // Perform further actions with payoutID and equityGroup
                      $.ajax({
                        url: that.URL + `/costdisplay?PAYOUT_ID=${payoutID}`,
                        type: "GET",
                        headers: {
                          auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                        },
                        dataType: "json",
                        success: function (data) {
                          // Update the global model with the fetched cost center data
                          that.globalModel.LoadCostCenterViewSummaryList_btp =
                            data.data.filter((o) => o.EXPENSE_COST_CENTER);
                          that.globalModel.LoadCostCenterViewSummaryList_btp_revenue =
                            data.data.filter((o) => o.REVENUE_COST_CENTER);
                          that.globalModel.LoadCostCenterViewSummaryList_btp_WBS =
                            data.data.filter((o) => o.EXPENSE_COST_CENTER);
                        },
                        error: function (e) {
                          console.log("error", e);
                        },
                      });

                      jQuery.ajax({
                        type: "GET",
                        headers: {
                          auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                        },
                        contentType: "application/json",
                        url:
                          that.URL + `/postdisplay_re/0?PAYOUT_ID=${payoutID}`,
                        dataType: "json",
                        async: true,
                        success: function (data) {
                          // Format date fields in the fetched data
                          data.data.forEach((element) => {
                            if (element.BEGIN_DATE) {
                              var date = element.BEGIN_DATE.toString();
                              var dataArray = date.split("-");
                              var format =
                                dataArray[1] +
                                "/" +
                                dataArray[2] +
                                "/" +
                                dataArray[0];
                              element.BEGIN_DATE_FORMAT = format.toString();
                            } else {
                              element.BEGIN_DATE_FORMAT = "";
                            }

                            if (element.END_DATE) {
                              var date = element.END_DATE.toString();
                              var dataArray = date.split("-");
                              var format =
                                dataArray[1] +
                                "/" +
                                dataArray[2] +
                                "/" +
                                dataArray[0];
                              element.END_DATE_FORMAT = format.toString();
                            } else {
                              element.END_DATE_FORMAT = "";
                            }

                            if (element.CREATED_DATE) {
                              var date = element.CREATED_DATE.toString();
                              var dataArray = date.split("");
                              var format =
                                dataArray[5] +
                                "" +
                                dataArray[6] +
                                "" +
                                dataArray[4] +
                                "" +
                                dataArray[8] +
                                "" +
                                dataArray[9] +
                                "" +
                                dataArray[7] +
                                "" +
                                dataArray[0] +
                                "" +
                                dataArray[1] +
                                "" +
                                dataArray[2] +
                                "" +
                                dataArray[3] +
                                "" +
                                dataArray[10] +
                                "" +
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
                              element.CREATED_DATE_FORMAT = format.toString();
                            } else {
                              element.CREATED_DATE_FORMAT = "";
                            }
                            if (element.UPDATED_DATE) {
                              var date = element.UPDATED_DATE.toString();
                              var dataArray = date.split("");
                              var format =
                                dataArray[5] +
                                "" +
                                dataArray[6] +
                                "" +
                                dataArray[4] +
                                "" +
                                dataArray[8] +
                                "" +
                                dataArray[9] +
                                "" +
                                dataArray[7] +
                                "" +
                                dataArray[0] +
                                "" +
                                dataArray[1] +
                                "" +
                                dataArray[2] +
                                "" +
                                dataArray[3] +
                                "" +
                                dataArray[10] +
                                "" +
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
                              element.UPDATED_DATE_FORMAT = format.toString();
                            } else {
                              element.UPDATED_DATE_FORMAT = "";
                            }
                          });

                          // Access the data directly from oModelPayout
                          var payoutData = data.data[0];
                          // Create an object with additional payout details
                          that.summarydata = {
                            payoutID: payoutData.PAYOUT_ID,
                            venture: payoutData.EXPENSE_VENTURE,
                            expventure: payoutData.EXPENSE_VENTURE,
                            revenueventure: payoutData.REVENUE_VENTURE,
                            expventurename:
                              payoutData.EXPENSE_VENTURE_DESCRIPTION,
                            revenueventurename:
                              payoutData.REVENUE_VENTURE_DESCRIPTION,
                            companyCode: payoutData.COMPANY_CODE,
                            companyCodename:
                              payoutData.COMPANY_CODE_DESCRIPTION,
                            status: payoutData.STATUS,
                            payoutType: payoutData.PAYOUT_TYPE,
                            bdate: payoutData.BEGIN_DATE_FORMAT,
                            edate: payoutData.END_DATE_FORMAT,
                            comments: payoutData.COMMENTS,
                          };
                          // Update global model with additional payout details
                          that.globalModel.payoutviewsummary = that.summarydata;
                          // that.getView().getModel("oModel").refresh();
                        },
                        error: function (e) {
                          console.log("error", e);
                        },
                      });

                      jQuery.ajax({
                        type: "GET",
                        contentType: "application/json",
                        url: that.URL + `/monprojoindisplaytreenew_re?PAYOUT_ID=${payoutID}`,
                        dataType: "json",
                        headers: {
                          auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                        },
                        success: function (data) {
                          that.globalModel.monthlylen = data.data.length;
                        },
                        error: function (e) {},
                      });

                      // Fetch JOA details
                      BusyIndicator.show(0);
                      setTimeout(function () {
                        BusyIndicator.hide();

                        jQuery.ajax({
                          type: "GET",
                          headers: {
                            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                          },
                          contentType: "application/json",
                          url: that.URL + `/additional_fields_filter?PAYOUT_ID=${payoutID}`,
                          dataType: "json",
                          async: false,
                          success: function (data) {
                            that.globalModel.additionalfields = data.data[0];
                          },
                          error: function (e) {},
                        });
                      });
                      dialog.close();
                      that.globalModel.PayoutProvison = payoutID;
                      that.globalModel.equityGroup = equityGroup;
                      var oRouter = sap.ui.core.UIComponent.getRouterFor(that);
                      oRouter.navTo("RouteWBSProvisionPage", {
                        payoutid: payoutID,
                        recal: "Egvalidation",
                      });
                    } else {
                      console.error(
                        "Failed to extract Payout ID or Equity Group."
                      );
                    }
                  },
                }),
              ],
            })
          );
        });
        // Create the dialog
        var dialog = new sap.m.Dialog({
          // title: "",
          contentWidth: "50%",
          contentHeight: "400px",
          resizable: true,
          draggable: true,
          content: [table],
          // beginButton: new sap.m.Button({
          //   text: "OK",
          //   press: function () {
          //     dialog.close();
          //   },
          // }),
          endButton: new sap.m.Button({
            text: "Cancel",
            press: function () {
              dialog.close();
            },
          }),
        });

        // Open the dialog
        dialog.open();
      },

      /**
       * Handles the change event for the accounting month.
       * Fetches data based on the selected accounting month and updates the view accordingly.
       *
       * @function
       * @private
       */
      onChangeAccountingMonth: function () {
        var that = this;
        // Get the selected accounting date
        var accountingdate = that.getView().byId("idAccounting").getValue();
        // console.log("accountingdate", accountingdate);
        var date = accountingdate.toString();
        var dataArray = date.split(" - ");
        let startdate = dataArray[0].split("/");
        let enddate = dataArray[1].split("/");
        let startdatefromformat = startdate[0] + "-" + startdate[1];
        let startdatetoformat = startdate[1] + "-" + startdate[0];
        let multistartdate = startdate[1] + "" + startdate[0];
        let multienddate = enddate[1] + "" + enddate[0];
        that.startdatefromformat = startdatefromformat;
        var startYear = parseInt(startdate[1]);
        var startMonth = parseInt(startdate[0]);
        var endYear = parseInt(enddate[1]);
        var endMonth = parseInt(enddate[0]);

        var datesInRange = [];

        for (var year = startYear; year <= endYear; year++) {
          var monthStart = year === startYear ? startMonth : 1;
          var monthEnd = year === endYear ? endMonth : 12;

          for (var month = monthStart; month <= monthEnd; month++) {
            var formattedMonth = year.toString() + ("0" + month).slice(-2); // Ensure two-digit month
            datesInRange.push("'" + formattedMonth + "'");
          }
        }

        // console.log("Selected Date Range: " + datesInRange.join(", "));
        that.multidate1 = datesInRange.join(" , ");
        that.multidate = datesInRange.join(",");
        //  console.log("multistartdate", that.multidate);
        sap.ui.core.BusyIndicator.show(0);
        // AJAX call to fetch data based on the selected accounting month
        jQuery.ajax({
          type: "GET",
          headers: {
            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
          },
          contentType: "application/json",
          url: that.URL + "/postpaydisplaynew/" + startdatefromformat + "?BEGIN_DATE=" + startdatetoformat,
          dataType: "json",
          success: function (data) {
            sap.ui.core.BusyIndicator.hide();
            // Store the length of the data
            that.len = data.data.length;
            if (data.data.length === 0) {
              that.byId("notepayout").setVisible(true);
            } else {
              that.byId("notepayout").setVisible(false);
            }
            // Format date fields
            data.data.forEach((element) => {
              if (element.BEGIN_DATE) {
                var date = element.BEGIN_DATE.toString();
                var dataArray = date.split("-");
                var format =
                  dataArray[1] + "/" + dataArray[2] + "/" + dataArray[0];
                element.BEGIN_DATE_FORMAT = format.toString();
              } else {
                element.BEGIN_DATE_FORMAT = "";
              }
              if (element.END_DATE) {
                var date = element.END_DATE.toString();
                var dataArray = date.split("-");
                var format =
                  dataArray[1] + "/" + dataArray[2] + "/" + dataArray[0];
                element.END_DATE_FORMAT = format.toString();
              } else {
                element.END_DATE_FORMAT = "";
              }
            });
            // Filter checked items
            const checkedTrueData = data.data.filter(
              (item) => item.CHECKED === true
            );
            // Set model for the filtered data
            var oModelPayoutMonth = new JSONModel(checkedTrueData);
            oModelPayoutMonth.setSizeLimit(500);
            that.getView().setModel(oModelPayoutMonth, "oModelPayoutMonth");
let uniqCC = [];
let uniqVenture = []
            data.data.map(elementcc=>{
              if (elementcc.COMPANY_CODE) {                
                uniqCC.push(elementcc.COMPANY_CODE)
              }
              if (elementcc.EXPENSE_VENTURE) {
                uniqVenture.push(elementcc.EXPENSE_VENTURE)
              }
            })
           
            let uniq = [...new Set(uniqCC)]
            let uniqVen = [...new Set(uniqVenture)]
            // Sorting in ascending order as numbers
            uniq.sort((x, y) => (x) - (y));
            uniqVen.sort((x, y) => (x) - (y));
            that.globalModel.CCode = uniq;
            that.globalModel.ExpenseVenture = uniqVen;
            // Refresh models
            that.getView().getModel("oModel").refresh();
            that.getView().getModel("oModelPayoutMonth").refresh();
            // Show message
            MessageToast.show("Your items have been shown");
          },
          error: function (e) {
            sap.ui.core.BusyIndicator.hide();
            console.log("error" + e);
          },
        });
        // Reset selected keys
        this.getView().byId("GetCompanyCode").setSelectedKey("");
        this.getView().byId("GetVenture").setSelectedKey("");
      },

      /**
       * Retrieves data for monthly display.
       * Retrieves the highest process ID and increments it by 1 to set as the default process ID.
       *
       * @function
       * @private
       */
      onMonthlyDisplay: function () {
        var that = this;
        BusyIndicator.show(0);
        setTimeout(function () {
          BusyIndicator.hide();
          // AJAX call to fetch data for monthly display
          jQuery.ajax({
            type: "GET",
            headers: {
              auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
            },
            contentType: "application/json",
            url: that.URL + "/processfilternew",
            dataType: "json",
            async: false,
            success: function (data) {
              // Hide the busy indicator
              //  BusyIndicator.hide();
              // Check if data is empty
              if (data.process.length === 0) {
                // If data is empty, set the highest process ID to a default value
                let highestnum = "100000";
                var oModelProcessMax = new JSONModel({ MaxID: highestnum });
                that.getView().setModel(oModelProcessMax, "oModelProcessMax");
              } else {
                // If data is not empty, find the highest process ID and increment it by 1
                // let highest = data.data.reduce((max, shot) => {
                //     return shot.PROCESS_ID >= max.PROCESS_ID ? shot : max;
                // });
                let highestValue = Number(
                  data.process.sort((a, b) => b.PROCESS_ID - a.PROCESS_ID)[0]
                    .PROCESS_ID
                );
                let highestnum = String(highestValue + 1).padStart(6, "0");

                var oModelProcessMax = new JSONModel({ MaxID: highestnum });
                that.getView().setModel(oModelProcessMax, "oModelProcessMax");
              }
            },
            error: function (e) {
              console.log("error" + e);
            },
          });
        });
      },

      onpresssavemonthly: function () {
        var oTable = this.getView().byId("idProcessTablePayout");
        var itemIndex = oTable.indexOfItem(oTable.getSelectedItem());
        var processId = this.getView().byId("idprocessID").getValue();
        this.process = processId;
        var selectedProcessMonthly = [];
        if (itemIndex !== -1) {
          var oItems = oTable.getSelectedItems();
          for (var i = 0; i < oItems.length; i++) {
            let PayoutIDMonthly = oItems[i].mAggregations.cells[0].getText();
            selectedProcessMonthly.push({ PAYOUT_ID: PayoutIDMonthly });
          }
        }

        let data = {
          PROCESS_ID: this.getView().byId("idprocessID").getValue(),
          MONTH_YEAR: this.getView().byId("idAccounting").getValue(),
          MONPRO_ITEMS: selectedProcessMonthly,
        };
        // console.log("data", selectedProcessMonthly);
        var that = this;
        sap.m.MessageBox.show(
          "Do you want to save the data?",
          sap.m.MessageBox.Icon.QUESTION,
          "Confirmation",
          [sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
          function (oAction) {
            if (oAction === sap.m.MessageBox.Action.YES) {
              $.ajax({
                //  url: that.URL + "/monprohdradd",
                type: "POST",
                headers: {
                  auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                },
                data: JSON.stringify(data),
                contentType: "application/json; charset=utf-8",
                success: function (data) {
                  that.onMonthlyDisplay();
                  that.getView().getModel("oModel").refresh();
                  that.getView().getModel("oModelPayoutMonth").refresh();
                  //that.byId("savemonthlyprocess").setEnabled(false);
                },
                error: function (e) {
                  console.log("error: " + e);
                },
              });
              MessageToast.show("Items Saved!!");
              that.getView().getModel("oModel").refresh();
              that.getView().getModel("oModelPayoutMonth").refresh();
            }
          }
        );
      },

      /**
       * Resets the filters applied to the table and resets the selected keys and values.
       *
       * @function
       * @private
       */
      onResetfilter: function () {
        var oTable = this.getView().byId("idProcessTablePayout");
        // Get the binding context of the TreeTable
        var oItemsBinding = oTable.getBinding("rows");
        
        var oFilter = [];
        // Clear any filters applied to the table
        oItemsBinding.filter(oFilter);
        // Reset selected keys and values for filters
        this.getView().byId("GetCompanyCode").setSelectedKey("");
        this.getView().byId("GetVenture").setSelectedKey("");
        this.byId("notepayout").setVisible(true);
        // Reset value for accounting date input to default formatted date
        this.getView().byId("idAccounting").setValue(this.formattedDate);
        var oModelPayoutMonth = new JSONModel(oFilter);
              this.getView().setModel(oModelPayoutMonth, "oModelPayoutMonth");
      },

      /**
       * Handles the selection event triggered by the "GetVenture" ComboBox.
       * Validates the selection and applies a filter to the table based on the selected company code.
       * Retrieves venture data based on the selected company code.
       *
       * @param {sap.ui.base.Event} oEvent The event object
       * @function
       * @private
       */
      onGetVenture: function (oEvent) {
        var oValidatedComboBox = oEvent.getSource(),
          sSelectedKey = oValidatedComboBox.getSelectedKey(),
          sValue = oValidatedComboBox.getValue();

        // Validate selection and display error message if necessary
        if (!sSelectedKey && sValue) {
          oValidatedComboBox.setValueState(sap.ui.core.ValueState.Error);
          oValidatedComboBox.setValueStateText(
            "Please enter a valid Company Code!!"
          );
        } else {
          oValidatedComboBox.setValueState(sap.ui.core.ValueState.None);
        }

        // Get table and binding
        var oTable = this.getView().byId("idProcessTablePayout");
        var oItemsBinding = oTable.getBinding("rows");

        // Get selected company code
        var companycode = this.getView().byId("GetCompanyCode").getValue();

        // Create filter based on the selected company code
        var companySel = companycode
          ? new sap.ui.model.Filter(
              "COMPANY_CODE",
              sap.ui.model.FilterOperator.EQ,
              companycode
            )
          : null;
        var oFilter = companySel ? [companySel] : [];

        // Apply filter to the table
        oItemsBinding.filter(oFilter, true);
        sap.m.MessageToast.show("Filter applied!!");

        // Retrieve venture data based on the selected company code
        var that = this;
        sap.ui.core.BusyIndicator.show(0);
        setTimeout(function () {
          sap.ui.core.BusyIndicator.hide();
          let companycode = that
            .getView()
            .byId("GetCompanyCode")
            .getSelectedKey();
          that.getView().byId("GetVenture").setSelectedKey();
          jQuery.ajax({
            type: "GET",
            headers: {
              auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
            },
            contentType: "application/json",
            url: that.URL + "/praventure_cc_2022/" + companycode,
            dataType: "json",
            async: false,
            success: function (data) {
              var oModelGetVenture = new sap.ui.model.json.JSONModel(data);
              oModelGetVenture.setSizeLimit(500);
              that.getView().setModel(oModelGetVenture, "oModelGetVenture");
            },
            error: function (e) {
              console.log("error: " + e);
            },
          });
        });
      },

      /**
       * Handles the search action triggered by the user.
       * Applies filters to the table based on the selected company code and venture.
       *
       * @function
       * @private
       */
      onSearch: function () {
        // Get table and binding
        var oTable = this.getView().byId("idProcessTablePayout");
        var oItemsBinding = oTable.getBinding("rows");

        // Get company code and venture values
        var companycode = this.getView().byId("GetCompanyCode").getValue();
        let venture = this.getView().byId("GetVenture").getValue();

        // Create filter for company code
        var companySel = companycode
          ? new sap.ui.model.Filter(
              "COMPANY_CODE",
              sap.ui.model.FilterOperator.EQ,
              companycode
            )
          : null;

        // Create filter for venture
        var ventureSel = venture
          ? new sap.ui.model.Filter(
              "EXPENSE_VENTURE",
              sap.ui.model.FilterOperator.EQ,
              venture
            )
          : null;

        // Combine filters
        var oFilter = [];
        if (companySel) {
          oFilter.push(companySel);
        }
        if (ventureSel) {
          oFilter.push(ventureSel);
        }

        // Apply filters to the table
        oItemsBinding.filter(oFilter, false);
        sap.m.MessageToast.show("Filter applied!!");
      },

      /**
       * Handles the company code selection filter action.
       * Fetches data based on the selected company code and updates the model accordingly.
       *
       * @function
       * @private
       */
      onCompanyCodeSelectFilter: function () {
        var that = this;
        var companycode = that
          .getView()
          .byId("searchFieldCompanyName")
          .getValue();

        // Make AJAX call to fetch data based on selected company code
        jQuery.ajax({
          type: "GET",
          headers: {
            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
          },
          contentType: "application/json",
          url:
            that.URL + "/payvendisplay?COMPANY_CODE=%27" + companycode + "%27",
          dataType: "json",
          success: function (data) {
            // Create a new JSON model with the fetched data
            var oModelPayoutVentureFilter = new sap.ui.model.json.JSONModel(
              data
            );
            oModelPayoutVentureFilter.setSizeLimit(500);

            // Set the model to the view with a specific name
            that
              .getView()
              .setModel(oModelPayoutVentureFilter, "oModelPayoutVentureFilter");
          },
        });
      },

      /**
       * Handles the venture selection filter action.
       * Fetches data based on the selected venture and updates the model accordingly.
       *
       * @function
       * @private
       */
      onVentureSelectFilter: function () {
        var that = this;
        var venture = that.getView().byId("searchField").getValue();

        // Make AJAX call to fetch data based on selected venture
        jQuery.ajax({
          type: "GET",
          headers: {
            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
          },
          contentType: "application/json",
          url:
            that.URL + "/payoutcostcenterdisplay?VENTURE=%27" + venture + "%27",
          dataType: "json",
          success: function (data) {
            // Create a new JSON model with the fetched data
            var oModelPayoutCostCenter1 = new sap.ui.model.json.JSONModel(data);
            oModelPayoutCostCenter1.setSizeLimit(500);

            // Set the model to the view with a specific name
            that
              .getView()
              .setModel(oModelPayoutCostCenter1, "oModelPayoutCostCenter1");
          },
        });
      },

      /**
       * Navigates to the monthly process display route.
       *
       * @function
       */
      onViewmonthlyDisplay: function () {
        var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
        oRouter.navTo("RouteMonthlyProcessDisplay");
      },

      /**
       * Collapses all nodes in the final recap tree table.
       *
       * @function
       * @private
       */
      CollapseAll: function () {
        var oTreeTable = this.byId("finalrecap");
        oTreeTable.collapseAll();
      },

      /**
       * Expands all nodes in the final recap tree table to level 2.
       *
       * @function
       * @private
       */
      ExpandAll: function () {
        var oTreeTable = this.byId("finalrecap");
        oTreeTable.expandToLevel(2);
      },

      /**
       * Collapses all nodes in the ACDOCA table tree table.
       *
       * @function
       * @private
       */
      Collapse: function () {
        var oTreeTable = this.byId("idACDOCAtable");
        oTreeTable.collapseAll();
      },

      /**
       * Expands all nodes in the ACDOCA table tree table to level 2.
       *
       * @function
       * @private
       */
      Expand: function () {
        var oTreeTable = this.byId("idACDOCAtable");
        oTreeTable.expandToLevel(2);
      },

      /**
       * Exports the revenue data to an Excel file.
       * If no rows are selected, exports all data; otherwise, exports selected rows.
       *
       * @function
       * @private
       */
      onExportRevenue: function () {
        // Expand the tree table to ensure all data is visible
        var oTreeTable = this.byId("idACDOCAtable");
        oTreeTable.expandToLevel(2);

        // Get the table and its binding
        var oTable = this.getView().byId("idACDOCAtable");
        var oBinding = oTable.getBinding();

        // Get the indices of selected rows
        var aSelectedIndices = oTable.getSelectedIndices();

        // Check if no rows are selected
        if (aSelectedIndices.length === 0) {
          // Extract all data from the binding
          var aData = oBinding.getContexts().map(function (oContext) {
            return oContext.getObject();
          });

          let newData = [];
          aData.forEach((r) => {
            let rowDataJson = {
              Payout_ID: r.PAYOUT_ID,
              Company_Code: r.BUKRS,
              Venture: r.VNAME,
              Accounting_Period: r.ACCT_PERIOD,
              Document_Number: r.DOC_NO,
              GL_Account_Numer: r.ACCT_NO,
              Account_Type: r.ACCT_TYPE_CD,
              Account_Category_Code: r.ACCT_CAT_CD,
              Division_Of_Intrest: r.DOI_NO,
              Product_Code: r.PD_CD,
              Well_ID_Number: r.WL_NO,
              Sales_Date_Month: r.SALE_DT,
              Delivery_Network_Number: r.DN_NO,
              Cost_Center: r.KOSTL,
              Volume_Base_Unit_Of_Measure: r.VOL_UOM,
              Purchaser_Number: r.PUR_NO,
              Owner_Net_Volume: r.NET_VOL,
              Total_Gross_Volume: r.GROSS_VOL,
              Owner_Net_Value: r.NET_VAL,
              Gross_Value: r.GROSS_VAL,
              Line_Item_Net_Tax_Amount: r.LINE_TAX_AM,
              Line_Item_Net_Tax_Reimbursement_Amount: r.LINE_RMB_AM,
              Line_Net_Marketing_Cost_Internal: r.LINE_INT_MKT_VAL,
              Line_Net_Marketing_Cost_External: r.LINE_EXT_MKT_VAL,
              Line_Net_Marketing_Cost_Reimbursement: r.LINE_DED_RMB_AM,
              Line_Other_Deducts_Amount: r.LINE_OTH_DED_AM,
            };
            newData.push(rowDataJson);
          });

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
                  "Revenue Recap"
                );
                var sFilename = "Revenue Recap.xlsx";
                XLSX.writeFile(workBook, sFilename);
              }
            }
          );

          // Collapse the tree table after export
          var oTreeTable = this.byId("idACDOCAtable");
          oTreeTable.collapseAll();
          return;
        }
      },

      // Seacond Content //

      /**
       * Handles the change event when the company selection changes.
       * Retrieves data based on the selected payout ID and posting month.
       *
       * @function
       * @private
       */
      onPayoutChangeExpense: function () {
        var that = this;
        BusyIndicator.show(0);
        setTimeout(function () {
          BusyIndicator.hide();
          // Get the selected payout ID
          var payoutid = that.getView().byId("onChangePayoutExpense").getSelectedKey();

            let expensepayload = {
              PAYOUT_ID: payoutid,
              MONTH: that.resultdate,
            };

          jQuery.ajax({
            type: "POST",
            headers: {
              auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
            },
            contentType: "application/json",
            url: that.URL + `/getexpensenew_re`,
            data: JSON.stringify(expensepayload),
            dataType: "json",
            async: false,
            success: function (data) {
              that.globalModel.PayoutTableData = data;
              
              var oModelGetTableData = new JSONModel(data);
              oModelGetTableData.setSizeLimit(500);
              that.getView().setModel(oModelGetTableData, "oModelGetTableData");
            },
            error: function (e) {
              console.log("error: " + e);
            },
          });
        });
      },

      /**
       * This function handles exporting data from a TreeTable in a SAPUI5 application.
       *
       * @function
       * @private
       */
      onExport: function () {
        // Get a reference to the TreeTable control named "TreeTableBasic"
        var oTreeTable = this.byId("TreeTableBasic");

        // Expand the TreeTable to level 3
        oTreeTable.expandToLevel(3);

        // Get a reference to the TreeTable control
        var oTable = this.getView().byId("TreeTableBasic");

        // Get the binding of the TreeTable
        var oBinding = oTable.getBinding();

        // Get the selected indices from the TreeTable
        var aSelectedIndices = oTable.getSelectedIndices();

        // If no rows are selected
        if (aSelectedIndices.length === 0) {
          // Get all the data from the TreeTable's binding context
          var aData = oBinding.getContexts().map(function (oContext) {
            return oContext.getObject();
          });

          let newData = [];
          aData.forEach((r) => {
            let rowDataJson = {
              Payout_ID: r.PAYOUT_ID,
              Provision_Group_ID: r.PROVISION_GROUP_ID,
              Provision_Group_Description: r.PROVISION_GROUP_DESCRIPTION,
              Gross_Pre_Penalty_Total: r.GROSS_PRE_PENALTY_TOTAL,
              Total: r.PENALTY_TOTAL,
              //Expense__Balance: r.GROSS_EXPENSE,
              Partner_ID: r.PARTNER_ID,
              Partner_Name: r.PARTNER_DESCRIPTION,
              Gross_Pre_Penality_Sub_Total: r.GROSS_PRE_PENALTY_SUB_TOTAL,
              //    // Penalty_Sub_Total: r.PENALTY_SUB_TOTAL,
              //     Posting_Date_in_the_Document: r.DOCUMENT_POSTING_DATE_FORMAT,
              //     Company_Code: r.COMPANY_CODE,
              //     Venture: r.VENTURE,
              //     Cost_Center: r.COST_CENTER,
              //   //  Provision_Type: r.PROVISION_TYPE,
              //     Interest_Type: r.INTEREST_TYPE,
              //     WBS: r.WBS,
              //     WBS_Description: r.WBS_DESCRITPTION,
              //  //   GL_Account: r.GL_ACCOUNT,
              //  Production_Month: r.PRODUCTION_MONTH_FORMAT,
              //  Gross_Pre_Penalty: r.AMOUNT,
              //    // Equity_Group_ID: r.EQUITY_GROUP_ID,
              //     EQ_Share: r.EQSHARE,
              //     Owner_Share: r.VALUE,
              //     Penalty_Percentage: r.PENALTY_PERCENTAGE,
              //     Owner_Total: r.Calculation,
            };
            newData.push(rowDataJson);
          });

          // Create a JSON model with the retrieved data
          var aDataModel = new sap.ui.model.json.JSONModel(newData);

          // Set the model on the view with a name "myData"
          this.getView().setModel(aDataModel, "myData");

          // Get the model from the view
          var myDataModel = this.getView().getModel("myData");

          // Get the data from the model
          var myResultsArray = myDataModel.getProperty("/");

          // Show a confirmation message box
          sap.m.MessageBox.show(
            "Do you want to download the data?",
            sap.m.MessageBox.Icon.QUESTION,
            "Confirmation",
            [sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
            function (oAction) {
              // If user clicks YES
              if (oAction === sap.m.MessageBox.Action.YES) {
                // Create a new Excel workbook
                var workBook = XLSX.utils.book_new();

                // Convert the data to a worksheet
                var workSheet = XLSX.utils.json_to_sheet(myResultsArray);

                // Append the worksheet to the workbook
                XLSX.utils.book_append_sheet(
                  workBook,
                  workSheet,
                  "Expense & Penalty Details"
                );

                // Define the filename
                var sFilename = "Expense & Penalty Details.xlsx";

                // Download the workbook as a file
                XLSX.writeFile(workBook, sFilename);
              }
            }
          );

          // Collapse the TreeTable
          oTreeTable.collapseAll();

          // Exit the function
          return;
        }
      },

      /**
       * This function handles exporting data from a TreeTable in a SAPUI5 application.
       *
       * @function
       * @private
       */
      onExportLineItems: function () {
        // Get a reference to the TreeTable control
        var oTable = this.getView().byId("lineitemstable");

        // Get the binding of the TreeTable
        var oBinding = oTable.getBinding();

        // Get the selected indices from the TreeTable
        var aSelectedIndices = oTable.getSelectedIndices();

        // If no rows are selected
        if (aSelectedIndices.length === 0) {
          // Get all the data from the TreeTable's binding context
          var aData = oBinding.getContexts().map(function (oContext) {
            return oContext.getObject();
          });
          let newData = [];
          aData.forEach((r) => {
            let rowDataJson = {
              Payout_ID: r.PAYOUT_ID,
              Provision_Group_ID: r.PROVISION_GROUP_ID,
              Provision_Group_Description: r.PROVISION_GROUP_DESCRIPTION,
              Gross_Pre_Penalty_Total: r.GROSS_PRE_PENALTY_TOTAL,
              Total: r.PENALTY_TOTAL,
              //Expense__Balance: r.GROSS_EXPENSE,
              Partner_ID: r.PARTNER_ID,
              Partner_Name: r.PARTNER_DESCRIPTION,
              Gross_Pre_Penality_Sub_Total: r.GROSS_PRE_PENALTY_SUB_TOTAL,
              // Penalty_Sub_Total: r.PENALTY_SUB_TOTAL,
              Posting_Date_in_the_Document: r.DOCUMENT_POSTING_DATE_FORMAT,
              Company_Code: r.COMPANY_CODE,
              Venture: r.VENTURE,
              Cost_Center: r.COST_CENTER,
              //  Provision_Type: r.PROVISION_TYPE,
              Interest_Type: r.INTEREST_TYPE,
              WBS: r.WBS,
              WBS_Description: r.WBS_DESCRITPTION,
              //   GL_Account: r.GL_ACCOUNT,
              Production_Month: r.PRODUCTION_MONTH_FORMAT,
              Gross_Pre_Penalty: r.AMOUNT,
              // Equity_Group_ID: r.EQUITY_GROUP_ID,
              EQ_Share: r.EQSHARE,
              Owner_Share: r.VALUE,
              Penalty_Percentage: r.PENALTY_PERCENTAGE,
              Owner_Total: r.Calculation,
            };
            newData.push(rowDataJson);
          });

          // Create a JSON model with the retrieved data
          var aDataModel = new sap.ui.model.json.JSONModel(newData);

          // Set the model on the view with a name "myData"
          this.getView().setModel(aDataModel, "myData");

          // Get the model from the view
          var myDataModel = this.getView().getModel("myData");

          // Get the data from the model
          var myResultsArray = myDataModel.getProperty("/");

          // Show a confirmation message box
          sap.m.MessageBox.show(
            "Do you want to download the data?",
            sap.m.MessageBox.Icon.QUESTION,
            "Confirmation",
            [sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
            function (oAction) {
              // If user clicks YES
              if (oAction === sap.m.MessageBox.Action.YES) {
                // Create a new Excel workbook
                var workBook = XLSX.utils.book_new();

                // Convert the data to a worksheet
                var workSheet = XLSX.utils.json_to_sheet(myResultsArray);

                // Append the worksheet to the workbook
                XLSX.utils.book_append_sheet(
                  workBook,
                  workSheet,
                  "Expense & Penalty Line Items"
                );

                // Define the filename
                var sFilename = "Expense & Penalty Line Items.xlsx";

                // Download the workbook as a file
                XLSX.writeFile(workBook, sFilename);
              }
            }
          );

          // Exit the function
          return;
        }
      },

      /**
       * This function handles exporting data from a Final Recap table in a SAPUI5 application.
       *
       * @function
       * @private
       */
      ExportFinalrecap: function () {
        // Get a reference to the TreeTable control
        var oTable = this.getView().byId("finalrecap");
        // Get the binding of the TreeTable
        var oBinding = oTable.getBinding();

          // Get all the data from the TreeTable's binding context
          var aData = oBinding.getContexts().map(function (oContext) {
            return oContext.getObject();
          });

          let newData = [];
          aData.forEach((r) => {
            let rowDataJson = {
              Provision_Group_ID: r.PROVISION_GROUP_ID,
              Provision_Group_Description: r.PROVISION_GROUP_DESCRIPTION,
              Gross_Pre_Penalty_Total: r.GROSS_PRE_PENALTY_TOTAL,
              Total: r.PENALTY_TOTAL,
              //Expense__Balance: r.GROSS_EXPENSE,
              Total_Net: r.TOTAL_NET,
              Partner_ID: r.PARTNER_ID,
              Partner_Name: r.PARTNER_DESCRIPTION,
              Gross_Pre_Penality_Sub_Total: r.GROSS_PRE_PENALTY_SUB_TOTAL,
              // Penalty_Sub_Total: r.PENALTY_SUB_TOTAL,
              Payout_ID: r.PAYOUT_ID,
              Company_Code: r.COMPANY_CODE,
              Venture: r.VENTURE,
              Cost_Center: r.COST_CENTER,
              Provision_Type: r.PROVISION_TYPE,
              WBS: r.WBS,
              WBS_Description: r.WBS_DESCRITPTION,
              Amount: r.AMOUNT,
              Equity_Group_ID: r.EQUITY_GROUP_ID,
              EQ_Share: r.EQSHARE,
              Interest_Type: r.INTEREST_TYPE,
              Owner_Share: r.VALUE,
              Penalty_Percentage: r.PENALTY_PERCENTAGE,
              Owner_Total: r.Calculation,
              Posting_Date_in_the_Document: r.DOCUMENT_POSTING_DATE_FORMAT,
            };
            newData.push(rowDataJson);
          });

          // Create a JSON model with the retrieved data
          var aDataModel = new sap.ui.model.json.JSONModel(newData);

          // Set the model on the view with a name "myData"
          this.getView().setModel(aDataModel, "myData");

          // Get the model from the view
          var myDataModel = this.getView().getModel("myData");

          // Get the data from the model
          var myResultsArray = myDataModel.getProperty("/");

          // Show a confirmation message box
          sap.m.MessageBox.show(
            "Do you want to download the data?",
            sap.m.MessageBox.Icon.QUESTION,
            "Confirmation",
            [sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
            function (oAction) {
              // If user clicks YES
              if (oAction === sap.m.MessageBox.Action.YES) {
                // Create a new Excel workbook
                var workBook = XLSX.utils.book_new();

                // Convert the data to a worksheet
                var workSheet = XLSX.utils.json_to_sheet(myResultsArray);

                // Append the worksheet to the workbook
                XLSX.utils.book_append_sheet(
                  workBook,
                  workSheet,
                  "Final Recap Details"
                );

                // Define the filename
                var sFilename = "Final Recap Details.xlsx";

                // Download the workbook as a file
                XLSX.writeFile(workBook, sFilename);
              }
            }
          );

          // Exit the function
          return;
      },

      /**
       * This function is triggered when the value of a ComboBox for Payout ID changes.
       *
       * @function
       * @private
       * @param {object} oEvent - Event object triggered by the ComboBox change.
       */
      onChangePayoutID: function (oEvent) {
        // Get the ComboBox instance triggering the event
        var oValidatedComboBox = oEvent.getSource();

        // Get the selected key and value from the ComboBox
        var sSelectedKey = oValidatedComboBox.getSelectedKey();
        var sValue = oValidatedComboBox.getValue();

        // If no key is selected and a value is entered
        if (!sSelectedKey && sValue) {
          // Set the ComboBox to error state
          oValidatedComboBox.setValueState(sap.ui.core.ValueState.Error);

          // Set an error message
          oValidatedComboBox.setValueStateText(
            "Please enter a valid Payout ID!!"
          );
        } else {
          // If a key is selected or no value is entered, reset to none error state
          oValidatedComboBox.setValueState(sap.ui.core.ValueState.None);
        }
      },

      /**
       * This function is responsible for retrieving Payout IDs.
       *
       * @function
       * @private
       */
      onPayoutIDGet: function () {
        // Store reference to 'this' for later use within asynchronous callbacks
        var that = this;

        // Show a busy indicator to indicate loading process
        BusyIndicator.show(0);

        // Perform AJAX request to fetch Payout IDs
        jQuery.ajax({
          type: "GET",
          headers: {
            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30", // Include authentication token
          },
          contentType: "application/json",
          url: that.URL + "/provisionpayoutdisplay", // Construct the URL for fetching data
          dataType: "json",
          async: false,
          success: function (data) {
            // Hide the busy indicator after timeout
            BusyIndicator.hide();
            // Upon successful retrieval, create a new JSONModel with the fetched data
            var oModelGetPayoutID = new JSONModel(data);

            // Set size limit for the model to optimize performance
            oModelGetPayoutID.setSizeLimit(500);

            // Set the model on the view with a name "oModelGetPayoutID"
            that.getView().setModel(oModelGetPayoutID, "oModelGetPayoutID");
          },
          error: function (e) {
            // Hide the busy indicator after timeout
            BusyIndicator.hide();
            // Log any errors that occur during the AJAX request
            console.log("error: " + e);
          },
        });
      },

      /**
       * This function collapses all nodes in the TreeTable.
       *
       * @function
       * @private
       */
      onCollapseAll: function () {
        // Get a reference to the TreeTable control named "TreeTableBasic"
        var oTreeTable = this.byId("TreeTableBasic");

        // Collapse all nodes in the TreeTable
        oTreeTable.collapseAll();
      },

      /**
       * This function expands nodes in the TreeTable to the first level.
       *
       * @function
       * @private
       */
      onExpandFirstLevel: function () {
        // Get a reference to the TreeTable control named "TreeTableBasic"
        var oTreeTable = this.byId("TreeTableBasic");

        // Expand nodes in the TreeTable to the first level
        oTreeTable.expandToLevel(3);
      },

      // Third Content //

      /**
       * This function resets filters and selected values in the view.
       *
       * @function
       * @private
       */
      onReset: function () {
        // Get a reference to the table control named "idACDOCAtable"
        var oTable = this.getView().byId("idACDOCAtable");

        // Get the binding for items in the table
        var oItemsBinding = oTable.getBinding("rows");

        // Clear any filters applied to the table
        var oFilter = [];
        oItemsBinding.filter(oFilter);

        // Reset selected values in ComboBoxes and input fields
        this.getView().byId("GetCompanyCode").setSelectedKey("");
        this.getView().byId("GetVenture").setSelectedKey("");
        this.getView().byId("iddate").setValue("");
      },

      /**
       * This function is triggered when the company code is changed.
       *
       * @function
       * @private
       */
      onCompanyCodeChange: function () {
        // Get the accounting date from the context
        var accountperiod = this.accountingdate;

        // Remove dashes from the accounting date string
        var dataArray = accountperiod.split("-").join("");

        // Reformat the accounting date to a specific format
        var format =
          dataArray[2] +
          "" +
          dataArray[3] +
          "" +
          dataArray[4] +
          "" +
          dataArray[5] +
          "" +
          dataArray[0] +
          "" +
          dataArray[1];

        // Store the reference to 'this' for later use within asynchronous callbacks
        var that = this;

        // Get the selected payout key
        var payout = that.byId("addPayoutCompanySelect2").getSelectedKey();

        // Show a busy indicator to indicate loading process
        BusyIndicator.show(0);

        // Set a timeout function to simulate loading delay
        setTimeout(function () {
          // Hide the busy indicator after timeout
          BusyIndicator.hide();

          // Perform AJAX request to fetch revenue cap data
          jQuery.ajax({
            type: "GET",
            headers: {
              auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30", // Include authentication token
            },
            contentType: "application/json",
            //  url: that.URL + "/getRevenuecapProc?Payout_id=" + payout + "&ACCT_PERIOD=" + format, // Construct the URL with parameters
            url:
              that.URL +
              "/getrevenuenew?PAYOUT_ID=" +
              payout +
              "&MONTH=" +
              that.resultdate,
            dataType: "json",
            async: false,
            success: function (data) {
              // Iterate through the data to reformat date fields
              data.data.forEach((element1) => {
                element1.children.forEach((element) => {
                  // Reformat SALE_DT field
                  if (element.SALE_DT) {
                    var date = element.SALE_DT.toString();
                    var dataArray = date.split("");
                    var format =
                      dataArray[4] +
                      "" +
                      dataArray[5] +
                      "/" +
                      dataArray[6] +
                      "" +
                      dataArray[7] +
                      "/" +
                      dataArray[0] +
                      "" +
                      dataArray[1] +
                      "" +
                      dataArray[2] +
                      "" +
                      dataArray[3];
                    element.SALE_DT_FORMAT = format.toString();
                  } else {
                    element.SALE_DT_FORMAT = "";
                  }

                  // Reformat ACCT_PERIOD field
                  if (element.ACCT_PERIOD) {
                    var date = element.ACCT_PERIOD.toString();
                    var dataArray = date.split("");
                    var format =
                      dataArray[4] +
                      "" +
                      dataArray[5] +
                      "/" +
                      dataArray[0] +
                      "" +
                      dataArray[1] +
                      "" +
                      dataArray[2] +
                      "" +
                      dataArray[3];
                    element.ACCT_PERIOD_FORMAT = format.toString();
                  } else {
                    element.ACCT_PERIOD_FORMAT = "";
                  }
                });
              });
              // Upon successful retrieval, create a new JSONModel with the fetched data
              var oModelRunACDOCAGet = new JSONModel(data);

              // Set size limit for the model to optimize performance
              oModelRunACDOCAGet.setSizeLimit(500);

              // Set the model on the view with a name "oModelRunACDOCAGet"
              that.getView().setModel(oModelRunACDOCAGet, "oModelRunACDOCAGet");
              // Call the 'Expand' function
              that.Expand();
            },
            error: function (e) {
              // Log any errors that occur during the AJAX request
              console.log("error: " + e);
            },
          });
        });
      },

      // onCompanyCodeGet: function () {
      //     var that = this;
      //     BusyIndicator.show(0);
      //     setTimeout(function () {
      //         BusyIndicator.hide();
      //         jQuery.ajax({
      //             type: "GET",
      //             headers: {
      //                 auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
      //             },
      //             contentType: "application/json",
      //             url: that.URL + "/pracompanycode_cc_2022",
      //             dataType: "json",
      //             async: false,
      //             success: function (data) {
      //                 var oModelGetCompanyCode = new JSONModel(data);
      //                 oModelGetCompanyCode.setSizeLimit(500);
      //                 that.getView().setModel(oModelGetCompanyCode, "oModelGetCompanyCode");
      //             },
      //             error: function (e) {
      //                 console.log("error: " + e);
      //             },
      //         });
      //     });
      // },

      /**
       * This function is triggered when the value of a ComboBox for Venture changes.
       *
       * @function
       * @private
       * @param {object} oEvent - Event object triggered by the ComboBox change.
       */
      onGetVentureReplication: function (oEvent) {
        // Get the ComboBox instance triggering the event
        var oValidatedComboBox = oEvent.getSource();

        // Get the selected key and value from the ComboBox
        var sSelectedKey = oValidatedComboBox.getSelectedKey();
        var sValue = oValidatedComboBox.getValue();

        // If no key is selected and a value is entered
        if (!sSelectedKey && sValue) {
          // Set the ComboBox to error state
          oValidatedComboBox.setValueState(sap.ui.core.ValueState.Error);

          // Set an error message
          oValidatedComboBox.setValueStateText(
            "Please enter a valid Venture!!"
          );
        } else {
          // If a key is selected or no value is entered, reset to none error state
          oValidatedComboBox.setValueState(sap.ui.core.ValueState.None);
        }
      },

      ondisable: function () {
        // Assuming you have a TreeTable instance named "treeTable"
        let oTreeTable = this.byId("idProcessTablePayout");
        var aSelectedIndices = oTreeTable.getSelectedIndices();
        // Get the binding context of the TreeTable
        var oBinding = oTreeTable.getBinding("rows");

        // Logic to deselect rows based on the value of a specific column
        for (var i = 0; i < aSelectedIndices.length; i++) {
          var oContext = oBinding.getContextByIndex(aSelectedIndices[i]);
          var sValue = oContext.getProperty("PAYOUT_ID"); // Assuming "valueColumn" is the property you want to check

          // Modify the condition based on your criteria
          if (sValue === "0000111") {
            oTreeTable.removeSelectionInterval(
              aSelectedIndices[i],
              aSelectedIndices[i]
            );
          }
        }
      },
      handleItemPress: function (oEvent) {
        // Get the context of the clicked item
        var oContext = oEvent.getSource().getBindingContext("oModelGetTableData");

        // Get the path of the current context
        var sPath = oContext.getPath();

        // Retrieve the necessary data from the parent contexts
        var oModel = oContext.getModel();
        var sPayoutId = oModel.getProperty(sPath.split("/TREE0")[0] + "/PAYOUT_ID");
        var sProvisionGroupId = oModel.getProperty(sPath.split("/TREE2")[0] + "/PROVISION_GROUP_ID");
        this.monthyear = oModel.getProperty(sPath.split("/TREE1")[0] + "/M_Y");
        
        var sPartnerId = oModel.getProperty(sPath + "/PARTNER_ID");
        this.sPayoutId = sPayoutId;
        this.sProvisionGroupId = sProvisionGroupId;
        this.sPartnerId = sPartnerId;
        
        BusyIndicator.show(0);
        var that = this;
        jQuery.ajax({
          type: "GET",
          headers: {
            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
          },
          contentType: "application/json",
          url: that.URL + "/getwbsrecords_re?PAYOUT_ID=" + sPayoutId + "&PROVISION_GROUP_ID=" + sProvisionGroupId + "&PARTNER_ID=" + sPartnerId + "&MONTH_YEAR=" + that.monthyear + "&PAGE=" + that.CurrentPage,
          // url: that.URL + "/getwbsrecords_re?PAYOUT_ID=0000455&PROVISION_GROUP_ID=1&PARTNER_ID=17&PAGE=0",
          dataType: "json",
          async: true,

          success: function (data) {
            BusyIndicator.hide();
            var oModelgetwbstotal_records = new JSONModel(data);
            that
              .getView()
              .setModel(oModelgetwbstotal_records, "oModelgetwbstotal_records");
            if (data.data.length < 100) {
              that.getView().byId("idBtnNextFetch").setEnabled(false);
            } else {
              that.getView().byId("idBtnNextFetch").setEnabled(true);
            }
            var oModelgetwbsrecords_re = new JSONModel(data.data);
            that
              .getView()
              .setModel(oModelgetwbsrecords_re, "oModelgetwbsrecords_re");
            var startRecord = that.CurrentPage + 1;
            var endRecord = that.CurrentPage + data.data.length;
            that
              .getView()
              .getModel("oView")
              .setProperty(
                "/currentRange",
                "Showing " + startRecord + " to " + endRecord
              );
            that.oRouter.navTo("detail", {
              layout: fioriLibrary.LayoutType.TwoColumnsBeginExpanded,
            });
            // that.byId("process_id").setText(PROCESS_ID);
            that.byId("payout_id").setText(sPayoutId);
            that.byId("partner").setText(sPartnerId);
            that.byId("provision").setText(sProvisionGroupId);
          },
          error: function (e) {
            BusyIndicator.hide();
            console.log("error: " + e);
          },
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

        BusyIndicator.show(0);

        jQuery.ajax({
          type: "GET",
          headers: {
            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
          },
          contentType: "application/json",
          url: that.URL + "/getwbsrecords_re?PAYOUT_ID=" + sPayoutId + "&PROVISION_GROUP_ID=" + sProvisionGroupId + "&PARTNER_ID=" + sPartnerId + "&MONTH_YEAR=" + that.monthyear + "&PAGE=" + that.CurrentPage,
          dataType: "json",
          async: true,

          success: function (data) {
            BusyIndicator.hide();
            if (data.data.length < 100) {
              that.getView().byId("idBtnNextFetch").setEnabled(false);
            } else {
              that.getView().byId("idBtnNextFetch").setEnabled(true);
            }

            var oModelgetwbsrecords_re = new JSONModel(data.data);
            that
              .getView()
              .setModel(oModelgetwbsrecords_re, "oModelgetwbsrecords_re");
            var startRecord = that.CurrentPage + 1;
            var endRecord = that.CurrentPage + data.data.length;
            that
              .getView()
              .getModel("oView")
              .setProperty(
                "/currentRange",
                "Showing " + startRecord + " to " + endRecord
              );
          },
          error: function (e) {
            BusyIndicator.hide();
            console.log("error: " + e);
          },
        });
      },

      handleFullScreen: function () {
        var sNextLayout = "MidColumnFullScreen";
        this.oRouter.navTo("detail", {
          layout: sNextLayout,
          product: this.oSystem,
        });
      },

      handleExitFullScreen: function () {
        var sNextLayout = "TwoColumnsBeginExpanded";
        this.oRouter.navTo("detail", {
          layout: sNextLayout,
          product: this.oSystem,
        });
      },

      handleClose: function (sChannelId, sEventId) {
        var sNextLayout = "OneColumn";
        this.oRouter.navTo("master", { layout: sNextLayout });
      },
    });
  }
);
