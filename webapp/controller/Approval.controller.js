sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/BusyIndicator",
    "sap/ui/core/library",
    "payoutdev/model/formatter",
    "sap/m/MessageBox",
    "sap/ui/core/Fragment",
  ],
  function (
    Controller, JSONModel, BusyIndicator, coreLibrary, formatter, MessageBox, Fragment) {
    "use strict";
    var ValueState = coreLibrary.ValueState;
    return Controller.extend("payoutdev.controller.Approval", {
      formatter: formatter,
      /**
       * Initializes the component.
       *
       * @function
       * @private
       */
      onInit: function () {
        // Store reference to 'this' for use in callback functions
        var that = this;

        // Get the resource bundle for internationalization
        that.oResourceBundle = that.getOwnerComponent().getModel("i18n").getResourceBundle();

        // Set up a global model and attach it to the view
        this.globalModel = this.getOwnerComponent().getModel("globalModel");
        var oModel = new JSONModel(this.globalModel);
        oModel.setSizeLimit(500);
        this.getView().setModel(oModel, "oModel");

        // Set the URL from the global model
        that.URL = that.globalModel.URL;

        // Retrieve the Owner Component and Router
        that.oOwnerComponent = that.getOwnerComponent();
        that.oRouter = sap.ui.core.UIComponent.getRouterFor(that).getRoute("RouteApproval");

        // Attach a matched event handler to the router
        that.oRouter.attachMatched(that.onRouteMatched, that);

        that.onLoadLogs();
      },

      onCancelReject: function () {
        // Destroy the dialog fragment
        this.byId("RejectReasons").destroy();
        // Reset the popover dialog
        this.pErrorLogPopover = undefined;
      },

      onPressReject: function () {
        var oView = this.getView();
        var that = this;
        if (!that.pErrorLogPopover) {
          // Load the fragment for importing data
          that.pErrorLogPopover = Fragment.load({
            id: oView.getId(),
            name: "payoutdev.view.reject",
            controller: that,
          }).then(function (oDialog) {
            oView.addDependent(oDialog);
            return oDialog;
          });
        }
        // Open the dialog fragment
        that.pErrorLogPopover.then(function (oDialog) {
          oDialog.open();
        });

        let ID = that.ID;
        BusyIndicator.show(0);
        jQuery.ajax({
          type: "GET",
          headers: {
            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
          },
          contentType: "application/json",
          url: that.URL + `/getwfapprovallist/?PRIMARY_ID=[${ID}]`,
          dataType: "json",
          async: false,
          success: function (data) {
            data.data.map((element) => {
              if (element.APPROVAL_STATUS == null) {
                element.APPROVAL_STATUS = "Review Pending";
              }
            });
            BusyIndicator.hide();
            
            var Pending = data.data.filter(
              (item) =>
                (item.APPROVAL_STATUS === "Active" ||
                  item.APPROVAL_STATUS === "Review Pending") &&
                (item.APPROVAL_BY === "" || item.APPROVAL_BY === null)
            );
            that.byId("pending").setCount(Pending.length);
          
            var oModelPendingReject = new JSONModel(Pending);
            that.getView().setModel(oModelPendingReject, "oModelPendingReject");
          },
          error: function (e) {
            BusyIndicator.hide();
            console.log("error", e);
          },
        });
      },

      onRefresh: function () {
        this.onLoadLogs();
      },

      onpresscellclick: function (oEvent) {
        // Check if any row is selected
        if (oEvent.getSource().getSelectedIndices().length === 0) {
          // If no row is selected, hide the "Next" button
          this.getView().byId("approve").setVisible(false);
          //this.getView().byId("reject").setVisible(false);
        } else {
          // If at least one row is selected, show the "Next" button
          //	this.getView().byId("reject").setVisible(true);
          this.getView().byId("approve").setVisible(true);
        }

        //Example code to retrieve selected data from the table
        var oTable = this.byId("approval");
        var aItems = oTable.getSelectedIndices();
        let IDs = [];
        for (var i = 0; i < aItems.length; i++) {
          var oTableContext = oTable.getContextByIndex(aItems[i]).getProperty();
          //console.log("oTableContext", oTableContext);
          var ids = oTableContext.ID;
          IDs.push(ids);
        }
        this.ID = IDs;
      },

      onPressApprove: function () {
        let that = this;

        let table = that.byId("approval");
        let selectedIndices = table.getSelectedIndices();
        let payoutids = [];
        let approval_list = [];
        let pay_id = [];
        let selectedIds = [];
        let maxmonth = "";
        let minmonth = "";
        let oSelectedMonths = [];
        // Get the model
        var oModel = this.getView().getModel("oModelPending");

        // Get the data (groups)
        var aGroups = oModel.getData();

        const selectedPayouts = aGroups.filter((payout) => payout.PAYOUT_ID);

        const payoutWithMinPeriod = selectedPayouts.reduce((min, payout) => {
          return new Date(payout.PERIOD.split("/").reverse().join("/")) <
            new Date(min.PERIOD.split("/").reverse().join("/"))
            ? payout
            : min;
        });
        minmonth = payoutWithMinPeriod.PERIOD;

        for (let i = 0; i < selectedIndices.length; i++) {
          // Get the context path of the selected row
          let context = table.getContextByIndex(selectedIndices[i]);
          let data = context.getObject();

          // Assuming the data structure has 'ID' and 'PROCESS_ID' properties
          const ids = data.ID;
          selectedIds.push(ids);
          const processid = data.PROCESS_ID;
          let payoutID = data.PAYOUT_ID;
          that.payid = data.PAYOUT_ID;
          let period = data.PERIOD;
          maxmonth = period;
          that.processid = processid;

          pay_id.push(payoutID);

        }
        
        let uniquePayoutIds = [...new Set(pay_id)];
        const allmonths = that.fillMonths(minmonth, maxmonth);

        let rejectedpayout = [];
        let eligliblepayout = [];
        let finalpayoutid = [];
        for (let i = 0; i < uniquePayoutIds.length; i++) {
          let getpayoutmonths = selectedPayouts.filter(
            (item) => item.PAYOUT_ID == uniquePayoutIds[i]
          );

          for (let j = 0; j < allmonths.length; j++) {
            let tempdata = getpayoutmonths.filter(
              (item) => item.PERIOD == allmonths[j]
            );
            if (tempdata.length > 0) {
              if (tempdata[0].PAYOUT_CURRENT_BALANCE <= 0) {
                rejectedpayout.push({
                  id: tempdata[0].ID,
                  process_id: tempdata[0].PROCESS_ID,
                  status: false,
                  payoutid: tempdata[0].PAYOUT_ID,
                  month: tempdata[0].PERIOD,
                });

                // break;
              } else {
                eligliblepayout.push({
                  id: tempdata[0].ID,
                  process_id: tempdata[0].PROCESS_ID,
                  status: true,
                  payoutid: tempdata[0].PAYOUT_ID,
                });
              }
            }
          }
        }

        let selectedids = selectedIds;

        let finaleligiblepayout = [];
        for (var i = 0; i < selectedids.length; i++) {
          let tempdata = eligliblepayout.filter((x) => x.id == selectedids[i]);
          if (tempdata.length > 0) {
            finaleligiblepayout.push(tempdata[0]);
            finalpayoutid.push(tempdata[0].payoutid);
          }
        }
        let newrejectedlist = [];
        let temppayoutid = [...new Set(rejectedpayout.map((x) => x.payoutid))];
for (let i = 0; i < temppayoutid.length; i++) {
    let tempdata = rejectedpayout.filter((x) => x.payoutid == temppayoutid[i]);
    if (tempdata.length > 1) {
      newrejectedlist.push(tempdata[0])
    } else {
      tempdata[0]["status"] = true;
            finaleligiblepayout.push(tempdata[0]);
            finalpayoutid.push(tempdata[0].payoutid);
    }
  
}

        finalpayoutid = [...new Set(finalpayoutid)];

        let output = {
          // "process_id": that.processid,
          approval_list: finaleligiblepayout,
          status_type: "approve",
          payout_ids: finalpayoutid,
          approval_by: that.globalModel.userinfoo,
        };

        if (newrejectedlist.length > 0) {
          let message = "";
          newrejectedlist.forEach((payoutId) => {
            message += `Payout ID ${payoutId.payoutid} cannot be approved until the following previous months ${payoutId.month} are zero or negative balance, Other selected payouts have been approved.\n`;
          });

          sap.m.MessageBox.warning(message, {
            icon: MessageBox.Icon.WARNING,
            title: "Warning",
            actions: [MessageBox.Action.OK, MessageBox.Action.CANCEL],
            onClose: function (oAction) {
              if (oAction === MessageBox.Action.OK) {
                BusyIndicator.show(0);

                jQuery.ajax({
                  type: "POST",
                  headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                  },
                  contentType: "application/json",
                  url: that.URL + `/updateapprovalstatus`,
                  dataType: "json",
                  data: JSON.stringify(output),
                  success: function (data) {
                    console.log("data", data);
                    that.onLoadLogs();
                    BusyIndicator.hide();
                    let oPayLoad = {
                      sMode: "NEW",
                      sDescription: `Status change for Payout ID ${pay_id} was approved and updated to "Paid Out".`,
                      sOldValue: "Review Pending",
                      sNewValue: "Paid Out",
                    };

                     that.onPostAuditLogs(oPayLoad)
                  },
                  error: function (e) {
                    BusyIndicator.hide();
                    console.log("error", e);
                    MessageBox.error(e.responseText);
                  },
                });
              }
            },
          });
        } else {
          sap.m.MessageBox.confirm("Do you want to approve the selected Payout IDs ?", {
            icon: MessageBox.Icon.QUESTION,
            title: "Confirm",
            actions: [MessageBox.Action.OK, MessageBox.Action.CANCEL],
            onClose: function (oAction) {
              if (oAction === MessageBox.Action.OK) {
                BusyIndicator.show(0);

                jQuery.ajax({
                  type: "POST",
                  headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                  },
                  contentType: "application/json",
                  url: that.URL + `/updateapprovalstatus`,
                  dataType: "json",
                  data: JSON.stringify(output),
                  success: function (data) {
                    console.log("data", data);
                    that.onLoadLogs();
                    BusyIndicator.hide();
                    let oPayLoad = {
                      sMode: "NEW",
                      sDescription: `Status change for Payout ID ${pay_id} was approved and updated to "Paid Out".`,
                      sOldValue: "Review Pending",
                      sNewValue: "Paid Out",
                    };

                     that.onPostAuditLogs(oPayLoad)
                  },
                  error: function (e) {
                    BusyIndicator.hide();
                    console.log("error", e);
                    MessageBox.error(e.responseText);
                  },
                });
              }
            },
          });
        }
        
      },

      onSaveReject: function () {
        let that = this;
        let table = that.byId("approvalreject");

        let rowCount = table.getBinding("rows").getLength();
        let approval_list = [];
        let pay_id = [];
        // Loop through all the rows
        for (let i = 0; i < rowCount; i++) {
          // Get the context path of the row
          let context = table.getContextByIndex(i);
          let data = context.getObject();

          // Assuming the input field is at a specific index, e.g., index 12
          let input = table.getRows()[i].getCells()[12].getValue();

          // Assuming the data structure has 'ID' and 'PROCESS_ID' properties
          const ids = data.ID;
          const processid = data.PROCESS_ID;
          const reason = input;
          let payoutID = data.PAYOUT_ID;
          pay_id.push(payoutID);
          that.processid = processid;
          approval_list.push({
            id: parseInt(ids),
            status: true,
            reason: reason,
            process_id: processid,
            payoutid: payoutID
          });
        }

        let output = {
          approval_list: approval_list,
          status_type: "reject",
          payout_ids: pay_id,
          approval_by: that.globalModel.userinfoo,
        };

        sap.m.MessageBox.show(
          "Do you want to reject this ID?",
          sap.m.MessageBox.Icon.QUESTION,
          "Confirmation",
          [sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
          function (oAction) {
            if (oAction === sap.m.MessageBox.Action.YES) {
              BusyIndicator.show(0);
              jQuery.ajax({
                type: "POST",
                headers: {
                  auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                },
                contentType: "application/json",
                url: that.URL + `/updateapprovalstatus`,
                dataType: "json",
                data: JSON.stringify(output),
                success: function (data) {
                  that.onLoadLogs();
                  BusyIndicator.hide();

                  let oPayLoad = {
                    sMode: "NEW",
                    sDescription: `Status change for Payout ID ${pay_id} was rejected and reverted to "Active".`,
                    sOldValue: "Review Pending",
                    sNewValue: "Active",
                  };

                  that.onPostAuditLogs(oPayLoad);
                },
                error: function (e) {
                  BusyIndicator.hide();
                  console.log("error", e);
                  MessageBox.error(e.responseText);
                },
              });
            }
          }
        );
        // Destroy the dialog fragment
        this.byId("RejectReasons").destroy();
        // Reset the popover dialog
        this.pErrorLogPopover = undefined;
      },

      onLoadLogs: function () {
        let that = this;
        let processid = that.globalModel.processid;
        if (processid) {
          BusyIndicator.show(0);
          jQuery.ajax({
            type: "GET",
            headers: {
              auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
            },
            contentType: "application/json",
            url: that.URL + `/getwfapprovallist/?PROCESSID=${processid}`,
            dataType: "json",
            success: function (data) {
              data.data.sort(
                (a, b) => new Date(b.APPROVAL_AT) - new Date(a.APPROVAL_AT)
              );
              data.data.map((element) => {
                
                if (element.APPROVAL_AT) {
                  var date = element.APPROVAL_AT.toString();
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
                  element.APPROVAL_AT = format.toString();
                }

                if (element.PERIOD) {
                  var date = element.PERIOD.toString();
                  var dataArray = date.split("-");
                  var format = dataArray[0] + "/" + dataArray[1];
                  element.PERIOD = format.toString();
                }
              });
              BusyIndicator.hide();

              var Reject = data.data.filter(
                (item) => item.APPROVAL_STATUS === "Active" && item.APPROVAL_BY
              );
              that.byId("rejected").setCount(Reject.length);
              var alldata = data.data
              
              var pending = data.data.filter(
                (item) =>
                  (item.APPROVAL_STATUS === "Review Pending") &&
                  (item.APPROVAL_BY == "" || item.APPROVAL_BY === null)
              );
              that.byId("pending").setCount(pending.length);
              that.byId("all").setCount(alldata.length);
              var paidOut = data.data.filter(
                (item) => item.APPROVAL_STATUS === "Paid out"
              );
              that.byId("approved").setCount(paidOut.length);
              var oModelReject = new JSONModel(Reject);
              that.getView().setModel(oModelReject, "oModelReject");
              var oModelPending = new JSONModel(pending);
              that.getView().setModel(oModelPending, "oModelPending");
              var oModelApprove = new JSONModel(paidOut);
              that.getView().setModel(oModelApprove, "oModelApprove");
              var oModelAllData = new JSONModel(alldata);
              that.getView().setModel(oModelAllData, "oModelAllData");
            },
            error: function (e) {
              BusyIndicator.hide();
              console.log("error", e);
            },
          });
        } else {
          BusyIndicator.show(0);
          jQuery.ajax({
            type: "GET",
            headers: {
              auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
            },
            contentType: "application/json",
            url: that.URL + "/getwfapprovallist",
            dataType: "json",
            success: function (data) {
              data.data.sort(
                (a, b) => new Date(b.APPROVAL_AT) - new Date(a.APPROVAL_AT)
              );
              data.data.map((element) => {
                if (element.APPROVAL_AT) {
                  var date = element.APPROVAL_AT.toString();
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
                  element.APPROVAL_AT = format.toString();
                }

                if (element.PERIOD) {
                  var date = element.PERIOD.toString();
                  var dataArray = date.split("-");
                  var format = dataArray[0] + "/" + dataArray[1];
                  element.PERIOD = format.toString();
                }
              });
              BusyIndicator.hide();

              var Reject = data.data.filter(
                (item) => item.APPROVAL_STATUS === "Active" && item.APPROVAL_BY
              );
              that.byId("rejected").setCount(Reject.length);
              var alldata = data.data
              
              var pending = data.data.filter(
                (item) =>
                  (item.APPROVAL_STATUS === "Review Pending") &&
                  (item.APPROVAL_BY === "" || item.APPROVAL_BY === null)
              );
              
              that.byId("pending").setCount(pending.length);
              that.byId("all").setCount(alldata.length);
              var paidOut = data.data.filter(
                (item) => item.APPROVAL_STATUS === "Paid out"
              );
              that.byId("approved").setCount(paidOut.length);
              var oModelReject = new JSONModel(Reject);
              that.getView().setModel(oModelReject, "oModelReject");
              var oModelPending = new JSONModel(pending);
              that.getView().setModel(oModelPending, "oModelPending");
              //console.log("oModelPending", oModelPending);
              var oModelApprove = new JSONModel(paidOut);
              that.getView().setModel(oModelApprove, "oModelApprove");
              var oModelAllData = new JSONModel(alldata);
              that.getView().setModel(oModelAllData, "oModelAllData");
            },
            error: function (e) {
              BusyIndicator.hide();
              console.log("error", e);
            },
          });
        }
      },
      onChangeMethod: function (oEvent) {
        var oSelectedBox = oEvent.getParameters().selectedItem.getText();
        if (oSelectedBox == "Management Approval") {
          var oNextUIState = "OneColumn";
          this.getOwnerComponent().getRouter().navTo("RouteMonthlyProcessJob", { layout: oNextUIState });
        } else if (oSelectedBox == "Status Review") {

        }
      },

      onRouteMatched: function () {
        this.getView().byId("methodApproval").setSelectedKey("Status Review");
      },

      onPostAuditLogs: function (oPayLoad) {
        var that = this;
        let postauditlogs = [
          {
            CREATED_BY: that.globalModel.userinfoo,
            REQUEST_MODE: oPayLoad.sMode,
            DESCRIPTION: oPayLoad.sDescription,
            OLD_VALUE: oPayLoad.sOldValue,
            NEW_VALUE: oPayLoad.sNewValue,
          },
        ];

        $.ajax({
          url: that.URL + "/postAuditLogs",
          type: "POST",
          headers: {
            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
          },
          contentType: "application/json; charset=utf-8",
          dataType: "json",
          data: JSON.stringify(postauditlogs),
          success: function (response) {
            //  console.log("response", response);
          },
          error: function (e) {
            // console.log("e", e);
            console.log("e.res", e.responseText);
            MessageBox.error(e.responseText);
          },
        });
      },

      fillMonths: function (minMonth, maxMonth) {
        const result = [];
        let [minMM, minYYYY] = minMonth.split("/").map(Number);
        let [maxMM, maxYYYY] = maxMonth.split("/").map(Number);

        while (minYYYY < maxYYYY || (minYYYY === maxYYYY && minMM <= maxMM)) {
          // Format month and year as MM/YYYY
          result.push(`${String(minMM).padStart(2, "0")}/${minYYYY}`);

          // Increment the month
          minMM++;
          if (minMM > 12) {
            minMM = 1; // Reset to January
            minYYYY++; // Increment the year
          }
        }

        return result;
      },

      onExportAlldata: function () {
        // Get the data from the model oModelnonopDisplay
        var oModel = this.getView().getModel("oModelAllData");
        var aData = oModel.getProperty("/");
 
         // Map and prepare data for export
         var newData = aData.map((r) => ({
           Process_ID: r.PROCESS_ID,
           Payout_ID: r.PAYOUT_ID,
           Period: r.PERIOD,
           Company_Code: r.COMPANY_CODE,
           Expense_Venture: r.EXPENSE_VENTURE,
           Revenue_Venture: r.REVENUE_VENTURE,
           Payout_Begining_Balance: r.PAYOUT_BEGINING_BALANCE,
           Adjusted_Balance: r.ADJUSTMENT_BALANCE,
           Total: r.PENALTY_TOTAL,
           Revenue: r.REVENUE,
           Payout_Current_Balance: r.PAYOUT_CURRENT_BALANCE,
           Status: r.APPROVAL_STATUS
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
             if (oAction === sap.m.MessageBox.Action.YES) {
               var workBook = XLSX.utils.book_new();
               var workSheet = XLSX.utils.json_to_sheet(myResultsArray);
 
               // Append worksheet to workbook
               XLSX.utils.book_append_sheet(workBook, workSheet, "All list");
 
               var sFilename = "All list.xlsx";
               XLSX.writeFile(workBook, sFilename);
             }
           }
         );
         return;
       },

       onExportPending: function () {
        // Get the data from the model oModelnonopDisplay
        var oModel = this.getView().getModel("oModelPending");
        var aData = oModel.getProperty("/");
 
         // Map and prepare data for export
         var newData = aData.map((r) => ({
           Process_ID: r.PROCESS_ID,
           Payout_ID: r.PAYOUT_ID,
           Period: r.PERIOD,
           Company_Code: r.COMPANY_CODE,
           Expense_Venture: r.EXPENSE_VENTURE,
           Revenue_Venture: r.REVENUE_VENTURE,
           Payout_Begining_Balance: r.PAYOUT_BEGINING_BALANCE,
           Adjusted_Balance: r.ADJUSTMENT_BALANCE,
           Total: r.PENALTY_TOTAL,
           Revenue: r.REVENUE,
           Payout_Current_Balance: r.PAYOUT_CURRENT_BALANCE,
           Status: r.APPROVAL_STATUS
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
             if (oAction === sap.m.MessageBox.Action.YES) {
               var workBook = XLSX.utils.book_new();
               var workSheet = XLSX.utils.json_to_sheet(myResultsArray);
 
               // Append worksheet to workbook
               XLSX.utils.book_append_sheet(workBook, workSheet, "Pending list");
 
               var sFilename = "Pending list.xlsx";
               XLSX.writeFile(workBook, sFilename);
             }
           }
         );
         return;
       },

      onExportApproved: function () {
        // Get the data from the model oModelnonopDisplay
        var oModel = this.getView().getModel("oModelApprove");
        var aData = oModel.getProperty("/");
 
         // Map and prepare data for export
         var newData = aData.map((r) => ({
           Process_ID: r.PROCESS_ID,
           Payout_ID: r.PAYOUT_ID,
           Period: r.PERIOD,
           Company_Code: r.COMPANY_CODE,
           Expense_Venture: r.EXPENSE_VENTURE,
           Revenue_Venture: r.REVENUE_VENTURE,
           Payout_Begining_Balance: r.PAYOUT_BEGINING_BALANCE,
           Adjusted_Balance: r.ADJUSTMENT_BALANCE,
           Total: r.PENALTY_TOTAL,
           Revenue: r.REVENUE,
           Payout_Current_Balance: r.PAYOUT_CURRENT_BALANCE,
           Status: r.APPROVAL_STATUS,
           Approved_By: r.APPROVAL_BY,
           Approved_At: r.APPROVAL_AT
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
             if (oAction === sap.m.MessageBox.Action.YES) {
               var workBook = XLSX.utils.book_new();
               var workSheet = XLSX.utils.json_to_sheet(myResultsArray);
 
               // Append worksheet to workbook
               XLSX.utils.book_append_sheet(workBook, workSheet, "Approved list");
 
               var sFilename = "Approved list.xlsx";
               XLSX.writeFile(workBook, sFilename);
             }
           }
         );
         return;
       },

      onExportReject: function () {
       // Get the data from the model oModelnonopDisplay
       var oModel = this.getView().getModel("oModelReject");
       var aData = oModel.getProperty("/");

        // Map and prepare data for export
        var newData = aData.map((r) => ({
          Process_ID: r.PROCESS_ID,
          Payout_ID: r.PAYOUT_ID,
          Period: r.PERIOD,
          Company_Code: r.COMPANY_CODE,
          Expense_Venture: r.EXPENSE_VENTURE,
          Revenue_Venture: r.REVENUE_VENTURE,
          Payout_Begining_Balance: r.PAYOUT_BEGINING_BALANCE,
          Adjusted_Balance: r.ADJUSTMENT_BALANCE,
          Total: r.PENALTY_TOTAL,
          Revenue: r.REVENUE,
          Payout_Current_Balance: r.PAYOUT_CURRENT_BALANCE,
          Status: r.APPROVAL_STATUS,
          Rejected_Reason: r.APPROVAL_REASON,
          Rejected_By: r.APPROVAL_BY,
          Rejected_At: r.APPROVAL_AT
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
            if (oAction === sap.m.MessageBox.Action.YES) {
              var workBook = XLSX.utils.book_new();
              var workSheet = XLSX.utils.json_to_sheet(myResultsArray);

              // Append worksheet to workbook
              XLSX.utils.book_append_sheet(workBook, workSheet, "Rejected list");

              var sFilename = "Rejected list.xlsx";
              XLSX.writeFile(workBook, sFilename);
            }
          }
        );
        return;
      },
    });
  }
);